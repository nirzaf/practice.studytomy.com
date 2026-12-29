import type { LearningCatalogue } from '@/lib/iprimary/catalogue';

import { games } from '@/lib/games';
export function describe(catalogue: LearningCatalogue) {
  return catalogue.allLessons().map((entry) => {
    const { lesson } = entry;
    const game = lesson.blocks.find((b) => b.kind === 'game');
    const questions = lesson.blocks.flatMap((b) =>
      b.kind === 'practice' ? [...b.questions] : [],
    );
    return {
      id: lesson.id,
      title: lesson.title,
      unitTitle: entry.unitTitle,
      subjectId: entry.subjectId,
      board: entry.board,
      gradeLevel: entry.gradeLevel ?? 4,
      strand: entry.strand,
      path: [entry.yearId, entry.subjectId, entry.unitId, lesson.id].join('/'),
      objectivePreview: lesson.objectives[0]?.text ?? entry.unitTitle,
      objectiveCodes: [...entry.objectiveCodes],
      keywords: [
        ...lesson.objectives.map((o) => o.text),
        ...lesson.blocks.flatMap((b) =>
          b.kind === 'vocabulary' ? b.terms.map((t) => t.term) : [],
        ),
        ...(lesson.manipulativeIds ?? []),
      ].join(' '),
      questions: questions.length,
      formats: [...new Set(questions.map((q) => q.kind.replaceAll('_', ' ')))],
      game: game
        ? {
            id: game.gameId,
            title: games[game.gameId].title,
            mission: games[game.gameId].mission,
          }
        : null,
    };
  });
}
export type HomeLibraryTopic = ReturnType<typeof describe>[number];
