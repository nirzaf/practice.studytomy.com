import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { facets, solidFinish, solidShape } from './geometry';

test('faceted cylinders and cones share geometry and use flat shading', () => {
  const prism = solidShape({
    shape: 'cylinder',
    at: [0, 0, 0],
    size: [0.2, 0.1, 0.3],
    color: '#ffffff',
    sides: 3,
  });
  const again = solidShape({
    shape: 'cylinder',
    at: [1, 0, 0],
    size: [0.4, 0.2, 0.1],
    color: '#000000',
    sides: 3,
  });
  assert.equal(prism.geometry, again.geometry);
  assert.equal(prism.flat, true);
  assert.equal(facets(2), undefined);
  assert.equal(facets(9), undefined);
  assert.equal(facets(4.2), 4);
});

test('a ring lies flat with the width, thickness and depth asked for', () => {
  const ring = solidShape({
    shape: 'torus',
    at: [0, 0, 0],
    size: [0.4, 0.05, 0.4],
    color: '#2a9d8f',
  });
  ring.geometry.computeBoundingBox();
  const box = ring.geometry.boundingBox!;
  const [sx, sy, sz] = ring.scale;
  assert.ok(Math.abs((box.max.x - box.min.x) * sx - 0.4) < 1e-6);
  // The tube is drawn with a few flat sides, so its height comes within a few per cent.
  assert.ok(Math.abs((box.max.y - box.min.y) * sy - 0.05) < 0.003);
  assert.ok(Math.abs((box.max.z - box.min.z) * sz - 0.4) < 1e-6);
});

test('a pill keeps its full height', () => {
  const pill = solidShape({
    shape: 'capsule',
    at: [0, 0, 0],
    size: [0.1, 0.4, 0.1],
    color: '#ffffff',
  });
  pill.geometry.computeBoundingBox();
  const box = pill.geometry.boundingBox!;
  assert.ok(Math.abs(box.max.y - box.min.y - 0.4) < 1e-6);
});

test('finish clamps roughness, glow and transparency', () => {
  const finish = solidFinish({
    shape: 'box',
    at: [0, 0, 0],
    size: [1, 1, 1],
    color: '#ffffff',
    rough: 2,
    glow: 3,
    clear: 1,
  });
  assert.equal(finish.roughness, 1);
  assert.equal(finish.glow, 1);
  assert.ok(Math.abs(finish.opacity - 0.1) < 1e-9);
});
