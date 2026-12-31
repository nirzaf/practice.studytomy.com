import { expect, test } from 'bun:test';
import { planTravel } from '../../packages/tomy/locomotion';
import { restingPose, travelPose } from '../../packages/tomy/pose';

const view = { width: 390, height: 844, size: 94 };
test('distance and elevation select a step, run or bounded jump', () => {
  const start = { x: 65, y: 150 };
  expect(planTravel(start, start, view)).toBeNull();
  const walk = planTravel(start, { x: 41, y: 150 }, view)!;
  const run = planTravel(start, { x: 260, y: 150 }, view)!;
  const jump = planTravel(start, { x: 65, y: 25 }, view)!;
  expect([walk.gait, run.gait, jump.gait]).toEqual(['walk', 'run', 'jump']);
  expect(walk.dir).toBe(-1);
  expect(run.duration).toBeGreaterThan(walk.duration);
  expect(jump.frames[0].translate).toBe('0px 125px');
  expect(jump.frames.at(-1)!.translate).toBe('0px 0px');
  for (const frame of jump.frames)
    expect(
      25 + parseFloat(frame.translate.split(' ')[1]),
    ).toBeGreaterThanOrEqual(4);
  const resized = planTravel({ x: 1400, y: 500 }, { x: 12, y: 500 }, view)!;
  expect(12 + parseFloat(resized.frames[0].translate)).toBe(
    view.width - view.size,
  );
});
test('steps alternate shoes and arms, jumps gather and land; no residual foot offset', () => {
  const pose = (gait: 'walk' | 'run' | 'jump', t: number) =>
    travelPose(restingPose, gait, 1, 1, t);
  expect(pose('run', 0.25).stride).toBeGreaterThan(0.8);
  expect(pose('run', 0.75).stride).toBeLessThan(-0.8);
  expect(pose('run', 0.25).armL).toBeGreaterThan(pose('run', 0.25).armR);
  expect(pose('jump', 0.5).tuck).toBe(1);
  expect(pose('jump', 0.87).squash).toBeLessThan(0.93);
  expect(Math.abs(pose('walk', 1).stride)).toBe(0);
  expect(pose('jump', 1).squash).toBeCloseTo(1);
});
