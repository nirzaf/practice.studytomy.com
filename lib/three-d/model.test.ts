import assert from 'node:assert/strict';
import { test } from 'bun:test';
import { linearColor, rotation, toGlb } from './model';

function readGlb(glb: Uint8Array) {
  const view = new DataView(glb.buffer, glb.byteOffset, glb.byteLength);
  assert.equal(view.getUint32(0, true), 0x46546c67);
  assert.equal(view.getUint32(8, true), glb.byteLength);
  const jsonLength = view.getUint32(12, true);
  const json = JSON.parse(
    new TextDecoder().decode(glb.slice(20, 20 + jsonLength)),
  );
  const binLength = view.getUint32(20 + jsonLength, true);
  return { json, binLength };
}

test('writes a valid binary glTF with one node per solid', () => {
  const glb = toGlb({
    solids: [
      { shape: 'box', at: [0, 0, 0], size: [1, 1, 1], color: '#ff0000' },
      {
        shape: 'sphere',
        at: [1, 0, 0],
        size: [0.5, 0.5, 0.5],
        color: '#00ff00',
        glow: 0.5,
      },
      {
        shape: 'cylinder',
        at: [0, 1, 0],
        size: [0.2, 1, 0.2],
        color: '#0000ff',
        turn: [0, 90],
      },
      {
        shape: 'cone',
        at: [0, 2, 0],
        size: [0.2, 1, 0.2],
        color: '#123456',
        clear: 0.5,
      },
    ],
  });
  const { json, binLength } = readGlb(glb);
  assert.equal(json.asset.version, '2.0');
  assert.equal(json.nodes.length, 4);
  assert.equal(json.buffers[0].byteLength, binLength);
  assert.equal(json.materials[3].alphaMode, 'BLEND');
  assert.ok(json.materials[1].emissiveFactor[1] > 0);
  for (const view of json.bufferViews)
    assert.ok(view.byteOffset + view.byteLength <= binLength);
  // Every index points at a real vertex.
  const bin = glb.slice(glb.byteLength - binLength);
  for (const mesh of json.meshes) {
    const { attributes, indices } = mesh.primitives[0];
    const count = json.accessors[attributes.POSITION].count;
    const view = json.bufferViews[json.accessors[indices].bufferView];
    const values = new Uint16Array(
      bin.slice(view.byteOffset, view.byteOffset + view.byteLength).buffer,
    );
    assert.ok(Math.max(...values) < count);
  }
});

test('converts sRGB colours to linear values', () => {
  assert.deepEqual(linearColor('#000000'), [0, 0, 0]);
  assert.deepEqual(linearColor('#ffffff'), [1, 1, 1]);
  assert.ok(Math.abs(linearColor('#808080')[0] - 0.2158) < 0.001);
});

test('combines turns about Y, X and Z into one unit quaternion', () => {
  const q = rotation([90, 0, 0]);
  assert.ok(q);
  assert.ok(
    Math.abs(q[1] - Math.SQRT1_2) < 1e-9 &&
      Math.abs(q[3] - Math.SQRT1_2) < 1e-9,
  );
  const r = rotation([30, 40, 50]);
  assert.ok(r);
  assert.ok(Math.abs(Math.hypot(...r) - 1) < 1e-9);
  assert.equal(rotation(undefined), undefined);
});
