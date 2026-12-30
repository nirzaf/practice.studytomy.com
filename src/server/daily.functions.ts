import { createServerFn } from '@tanstack/react-start';
import { learningRepository } from './learning-catalogue.server';
export const loadDaily = createServerFn({ method: 'GET' }).handler(async () => {
  const all = (await learningRepository.load())
    .allLessons()
    // The shared challenge is for Grades 4 and 5: Grade 1 is too young and
    // Grade 7 follows another curriculum.
    .filter(({ gradeLevel }) => gradeLevel !== 1 && gradeLevel !== 7)
    .flatMap(({ lesson }) =>
      lesson.blocks.flatMap((b) =>
        b.kind === 'practice'
          ? b.questions.flatMap((q) =>
              q.kind === 'multiple_choice'
                ? [{ ...q, topic: lesson.title }]
                : [],
            )
          : [],
      ),
    );
  const now = new Date();
  const start = Math.floor(now.getTime() / 86400000) * 5;
  return {
    day: now.toISOString().slice(0, 10),
    questions: Array.from(
      { length: 5 },
      (_, i) => all[(start + i) % all.length],
    ),
  };
});
