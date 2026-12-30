import { expect, test } from 'bun:test';
import { loadGame } from '@/components/learning/games/load';
import { allLevels } from './engine';
import type { GameId } from './ids';
import type { Setup } from './types';

/** The reply a learner gets after changing part of the right answer. */
async function reply(id: GameId, levelId: string, change: Setup) {
  const { game } = await loadGame(id);
  const level = allLevels(game).find((item) => item.id === levelId);
  if (!level) throw new Error(`No level ${levelId}`);
  const verdict = game.evaluate(level, { ...level.solution, ...change });
  return verdict.ok ? 'right' : game.misconceptions[verdict.misconception];
}

test('Noon Gate only suggests a new disc when a disc can work', async () => {
  const { game } = await loadGame('noon-gate');
  const rings = allLevels(game).filter((level) => level.mode === 'ring');
  expect(rings.length).toBeGreaterThan(3);
  for (const level of rings)
    for (const metal of ['Ash', 'Reed', 'Sun']) {
      const verdicts = Array.from({ length: 15 }, (_, i) =>
        game.evaluate(level, { ...level.solution, metal, n: i + 1 }),
      );
      const canWork = verdicts.some((verdict) => verdict.ok);
      for (const verdict of verdicts)
        if (!verdict.ok && !/Index$/.test(verdict.misconception))
          expect(verdict.misconception === 'metal').toBe(!canWork);
    }
});

test('a reply answers the choice that was made', async () => {
  const { game } = await loadGame('texture-trail');
  const bead = allLevels(game).find(
    (level) =>
      level.mode === 'describe' &&
      String(level.goal.objects).split(',').includes('bead'),
  )!;
  const key = ['a', 'b', 'c'][
    String(bead.goal.objects).split(',').indexOf('bead')
  ];
  expect(await reply('texture-trail', bead.id, { [key]: 'hard' })).toContain(
    'different test',
  );
  expect(await reply('texture-trail', bead.id, { [key]: 'dull' })).toContain(
    'Glass can be shiny',
  );

  const lunch = await loadGame('rainbow-lunchbox');
  const meal = allLevels(lunch.game).find((level) => 'meal' in level.solution)!;
  expect(await reply('rainbow-lunchbox', meal.id, { meal: 'skip' })).toContain(
    'With no meal',
  );

  const circuit = await loadGame('circuit-town');
  const home = allLevels(circuit.game).find((level) => level.mode === 'home')!;
  expect(await reply('circuit-town', home.id, { action: 'cord' })).toContain(
    'never the cable',
  );

  const garden = await loadGame('word-garden');
  const hopeless = allLevels(garden.game).find((level) =>
    garden.game
      .controls(level, level.solution)
      .some((control) => control.label === 'Antonym of hopeless'),
  )!;
  expect(await reply('word-garden', hopeless.id, { antonym: 'sad' })).toContain(
    'not the opposite',
  );
});
