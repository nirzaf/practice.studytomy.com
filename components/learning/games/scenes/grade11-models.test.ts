import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { games } from '@/lib/games/index';
import type { GameId } from '@/lib/games/ids';
import { model as hollow } from './hollow-sea';
import { model as afterimage } from './afterimage-harbour';
import { model as foldaway } from './foldaway-sky';
import { model as borrowed } from './borrowed-minute';
import { model as tandem } from './tandem-drift';
import { model as parcel } from './parcel-zero';
import { model as neon } from './neon-ravine';
import { model as hush } from './hush-line';
import { model as roof } from './last-green-roof';

const MODELS = {
  'hollow-sea': hollow,
  'afterimage-harbour': afterimage,
  'foldaway-sky': foldaway,
  'borrowed-minute': borrowed,
  'tandem-drift': tandem,
  'parcel-zero': parcel,
  'neon-ravine': neon,
  'hush-line': hush,
  'last-green-roof': roof,
} as const;

// Each solid is one draw call; keep every scene light enough for an older phone.
const MOST_SOLIDS = 260;

test('every Grade 11 3D scene stays within its budget and uses valid solids', () => {
  for (const [id, model] of Object.entries(MODELS)) {
    const game = games[id as GameId];
    for (const level of [...game.levels, ...game.reviews, game.bonus])
      for (const [setup, outcome] of [
        [level.start, 'none'],
        [level.solution, 'solved'],
      ] as const) {
        const scene = model({ level, setup, outcome });
        assert.ok(
          scene.solids.length <= MOST_SOLIDS,
          `${level.id}: ${scene.solids.length} solids`,
        );
        assert.ok(
          (scene.lamps?.length ?? 0) <= 4,
          `${level.id}: too many lamps`,
        );
        for (const solid of scene.solids) {
          assert.ok(
            solid.size.every((v) => Number.isFinite(v) && v > 0),
            `${level.id}: bad size`,
          );
          assert.ok(
            solid.at.every(Number.isFinite),
            `${level.id}: bad position`,
          );
          assert.match(
            solid.color,
            /^#[0-9a-f]{6}$/i,
            `${level.id}: bad colour`,
          );
        }
      }
  }
});
