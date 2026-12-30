import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { fileLearningRepository } from './files';
import { validateScienceLesson } from './science-validator';

test('Year 2 Maths and Science each have eight game lessons with six checks', async () => {
  const catalogue = await fileLearningRepository(
    'content/iprimary',
    'public',
  ).load();

  const subjects = catalogue.subjectsForYear('year-2');
  assert.deepEqual(
    subjects.map((subject) => subject.id),
    ['maths', 'science'],
  );
  const maths = subjects.find((subject) => subject.id === 'maths');
  const science = subjects.find((subject) => subject.id === 'science');
  assert.ok(maths);
  assert.ok(science);
  assert.equal(maths.units.length, 8);
  assert.equal(science.units.length, 4);

  const entries = catalogue
    .allLessons()
    .filter((entry) => entry.yearId === 'year-2');
  assert.equal(entries.length, 16);
  for (const entry of entries) {
    assert.equal(entry.gradeLevel, 2, entry.lesson.id);
    // Built from the public curriculum without official books, so the
    // mapping stays honest and no objective codes are claimed.
    assert.equal(entry.lesson.mapping, 'needs_review', entry.lesson.id);
    assert.deepEqual(entry.objectiveCodes, [], entry.lesson.id);
    assert.ok(
      entry.lesson.blocks.some((block) => block.kind === 'game'),
      `${entry.lesson.id} has no game`,
    );
    const questions = entry.lesson.blocks
      .filter((block) => block.kind === 'practice')
      .flatMap((block) => block.questions);
    assert.equal(questions.length, 6, entry.lesson.id);
    assert.deepEqual(
      [...entry.lesson.requiredChecks].sort(),
      questions.map((question) => question.id).sort(),
      entry.lesson.id,
    );
    if (entry.subjectId === 'science')
      assert.deepEqual(validateScienceLesson(entry), [], entry.lesson.id);
  }
});
