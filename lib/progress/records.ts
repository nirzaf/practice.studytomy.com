import { decodeProgress } from '../iprimary/local-progress';
import { loadProgress, type StorageLike } from './store';
import { MASTERY_STORAGE_KEY, decodeMasteryState } from './unified';

export interface ProgressRow {
  kind: string;
  id: string;
  data: Record<string, unknown>;
}

// Project each kind explicitly. Neither question material nor learner input
// belongs in the reporting database, even when loading an imported backup.
export function collectRecords(storage: StorageLike): ProgressRow[] {
  const { state, storageMode, notice } = loadProgress(storage);
  if (storageMode === 'unsaved' || notice)
    throw new Error('Local progress needs attention.');
  const rows: ProgressRow[] = [];
  function add(kind: string, id: string, data: Record<string, unknown>) {
    rows.push({ kind, id, data });
  }
  const {
    captions,
    reducedMotion,
    voiceEngine,
    voice,
    speed,
    music,
    soundEffects,
  } = state.preferences;
  add('preferences', 'current', {
    captions,
    reducedMotion,
    voiceEngine,
    voice,
    speed,
    music,
    soundEffects,
  });
  for (const item of Object.values(state.lessons)) {
    if (!item) continue;
    const {
      lessonId,
      contentVersion,
      lastBaseTimeMs,
      visitedSceneIds,
      completedGateIds,
      lastVisitedAt,
    } = item;
    add('lesson', lessonId, {
      contentVersion,
      lastBaseTimeMs,
      visitedSceneIds,
      completedGateIds,
      lastVisitedAt,
    });
  }
  for (const item of Object.values(state.objectives)) {
    if (!item) continue;
    const {
      objectiveId,
      status,
      correct,
      eligible,
      lastAttemptAt,
      evidenceAttemptIds,
    } = item;
    add('objective', objectiveId, {
      status,
      correct,
      eligible,
      lastAttemptAt,
      evidenceAttemptIds,
    });
  }
  for (const {
    id,
    sessionId,
    recordedAt,
    outcome,
    earnedMarks,
    hintsUsed,
    solutionViewed,
    firstSubmission,
    exploredModel,
    question,
  } of state.attempts) {
    add('attempt', id, {
      sessionId,
      recordedAt,
      outcome,
      earnedMarks,
      hintsUsed,
      solutionViewed,
      firstSubmission,
      exploredModel,
      lessonId: question.lessonId,
      objectiveId: question.objectiveId,
      questionId: question.id,
    });
  }
  for (const {
    id,
    lessonId,
    mode,
    state: status,
    currentIndex,
    attemptIds,
    startedAt,
    completedAt,
    submittedQuestionIds,
    revealedQuestionIds,
    exploredQuestionIds,
  } of state.practiceSessions) {
    add('practice', id, {
      lessonId,
      mode,
      state: status,
      currentIndex,
      attemptIds,
      startedAt,
      completedAt,
      submittedQuestionIds,
      revealedQuestionIds,
      exploredQuestionIds,
    });
  }
  for (const {
    id,
    assessmentId,
    state: status,
    currentIndex,
    startedAt,
    submittedAt,
    earnedMarks,
  } of state.assessments) {
    add('assessment', id, {
      assessmentId,
      state: status,
      currentIndex,
      startedAt,
      submittedAt,
      earnedMarks,
    });
  }
  const mastery = decodeMasteryState(
    JSON.parse(storage.getItem(MASTERY_STORAGE_KEY) ?? 'null'),
  );
  for (const {
    lessonId,
    board,
    gradeLevel,
    subjectId,
    strand,
    canonicalTopicId,
    objectiveCodes,
    state: status,
    updatedAt,
  } of Object.values(mastery.records)) {
    add('mastery', lessonId, {
      board,
      gradeLevel,
      subjectId,
      strand,
      canonicalTopicId,
      objectiveCodes,
      state: status,
      updatedAt,
    });
  }
  const prefix = 'studytomy.iprimary.progress.v1.';
  const latest = JSON.parse(storage.getItem(prefix + 'latest') ?? 'null');
  if (
    typeof latest?.path === 'string' &&
    /^\/learn\/[a-z0-9/-]+$/i.test(latest.path)
  )
    add('continuation', 'latest', { path: latest.path });
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(prefix + 'lesson.')) continue;
    const id = key.slice((prefix + 'lesson.').length);
    const item = decodeProgress(JSON.parse(storage.getItem(key) ?? 'null'), id);
    if (!item) continue;
    const {
      contentVersion,
      assessmentVersion,
      state: status,
      mode,
      correctRequiredCheckIds,
      position,
      checks,
    } = item;
    add('library', id, {
      contentVersion,
      assessmentVersion,
      state: status,
      mode,
      correctRequiredCheckIds,
      audioMs: position.audioMs,
      videoMs: Object.values(position.videoMsByBlock).reduce(
        (a, b) => a + b,
        0,
      ),
    });
    for (const [questionId, { wrong, last }] of Object.entries(checks)) {
      add('check', id + ':' + questionId, {
        lessonId: id,
        questionId,
        wrong,
        last,
      });
    }
  }
  return rows;
}
