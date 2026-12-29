/**
 * A small, renderer-free description of a 3D scene, and a GLB writer for it.
 *
 * Games describe what to show as a list of simple solids. The 3D stage turns
 * the list into a binary glTF file and hands it to Filament, so no model files
 * have to be downloaded and every picture stays in step with the game state.
 */

export type Shape = 'box' | 'sphere' | 'cylinder' | 'cone';

export interface Solid {
  readonly shape: Shape;
  /** Centre of the solid, in metres. Y is up. */
  readonly at: readonly [number, number, number];
  /** Width, height and depth, in metres. */
  readonly size: readonly [number, number, number];
  /** Hex colour, such as #d9a441. */
  readonly color: string;
  /**
   * Rotation in degrees: about the vertical Y axis, then the X axis, then
   * the Z axis, applied to the solid in the reverse order (Z first).
   */
  readonly turn?: readonly [number, number] | readonly [number, number, number];
  /** Makes a solid glow, such as a light source. Kept low: Filament adds light to it. */
  readonly glow?: number;
  readonly metal?: boolean;
  /** 0 to 1, where 1 is fully transparent. */
  readonly clear?: number;
}

export interface Model3D {
  readonly solids: readonly Solid[];
  /** Where the camera looks, and how far away it starts. */
  readonly focus?: readonly [number, number, number];
  readonly distance?: number;
  readonly sky?: string;
}

interface Mesh {
  readonly positions: number[];
  readonly normals: number[];
  readonly indices: number[];
}

/** A unit solid centred on the origin, fitting a 1 × 1 × 1 box. */
function unitMesh(shape: Shape): Mesh {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  const vertex = (p: readonly number[], n: readonly number[]) => {
    positions.push(p[0], p[1], p[2]);
    normals.push(n[0], n[1], n[2]);
    return positions.length / 3 - 1;
  };
  if (shape === 'box') {
    const faces: [number[], number[], number[]][] = [
      [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
      [
        [-1, 0, 0],
        [0, 1, 0],
        [0, 0, -1],
      ],
      [
        [0, 1, 0],
        [0, 0, 1],
        [1, 0, 0],
      ],
      [
        [0, -1, 0],
        [0, 0, -1],
        [1, 0, 0],
      ],
      [
        [0, 0, 1],
        [1, 0, 0],
        [0, 1, 0],
      ],
      [
        [0, 0, -1],
        [-1, 0, 0],
        [0, 1, 0],
      ],
    ];
    for (const [n, u, v] of faces) {
      const corner = (a: number, b: number) =>
        vertex(
          [0, 1, 2].map((i) => (n[i] + a * u[i] + b * v[i]) / 2),
          n,
        );
      // Wind each face so that it faces outwards.
      const cross = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ];
      const outward = cross[0] * n[0] + cross[1] * n[1] + cross[2] * n[2] > 0;
      const [a, b, c, d] = [
        corner(-1, -1),
        corner(1, -1),
        corner(1, 1),
        corner(-1, 1),
      ];
      if (outward) indices.push(a, b, c, a, c, d);
      else indices.push(a, c, b, a, d, c);
    }
    return { positions, normals, indices };
  }
  if (shape === 'sphere') {
    const rings = 16;
    const segments = 24;
    for (let r = 0; r <= rings; r += 1) {
      const phi = (r / rings) * Math.PI;
      for (let s = 0; s <= segments; s += 1) {
        const theta = (s / segments) * Math.PI * 2;
        const n = [
          Math.sin(phi) * Math.cos(theta),
          Math.cos(phi),
          Math.sin(phi) * Math.sin(theta),
        ];
        vertex(
          n.map((x) => x / 2),
          n,
        );
      }
    }
    for (let r = 0; r < rings; r += 1)
      for (let s = 0; s < segments; s += 1) {
        const a = r * (segments + 1) + s;
        const b = a + segments + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    return { positions, normals, indices };
  }
  // Cylinders and cones share a side wall and caps.
  const segments = 28;
  const top = shape === 'cone' ? 0 : 0.5;
  const slope = shape === 'cone' ? 0.5 : 0;
  const side: number[] = [];
  for (let s = 0; s <= segments; s += 1) {
    const theta = (s / segments) * Math.PI * 2;
    const [c, n] = [Math.cos(theta), Math.sin(theta)];
    const length = Math.hypot(1, slope);
    const normal = [c / length, slope / length, n / length];
    side.push(
      vertex([c * 0.5, -0.5, n * 0.5], normal),
      vertex([c * top, 0.5, n * top], normal),
    );
  }
  for (let s = 0; s < segments; s += 1) {
    const [a, b, c, d] = [
      side[s * 2],
      side[s * 2 + 1],
      side[s * 2 + 2],
      side[s * 2 + 3],
    ];
    indices.push(a, b, c, c, b, d);
  }
  const cap = (y: number, radius: number, up: number) => {
    if (radius === 0) return;
    const centre = vertex([0, y, 0], [0, up, 0]);
    const ring: number[] = [];
    for (let s = 0; s <= segments; s += 1) {
      const theta = (s / segments) * Math.PI * 2;
      ring.push(
        vertex(
          [Math.cos(theta) * radius, y, Math.sin(theta) * radius],
          [0, up, 0],
        ),
      );
    }
    for (let s = 0; s < segments; s += 1)
      if (up > 0) indices.push(centre, ring[s + 1], ring[s]);
      else indices.push(centre, ring[s], ring[s + 1]);
  };
  cap(0.5, top, 1);
  cap(-0.5, 0.5, -1);
  return { positions, normals, indices };
}

/** Converts #rrggbb to linear RGB, as glTF expects. */
export function linearColor(hex: string): [number, number, number] {
  const value = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const n = value ? Number.parseInt(value[1], 16) : 0x888888;
  const channel = (byte: number) => {
    const c = byte / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return [channel(n >> 16), channel((n >> 8) & 255), channel(n & 255)];
}

type Quaternion = [number, number, number, number];
const multiply = (a: Quaternion, b: Quaternion): Quaternion => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const about = (axis: 0 | 1 | 2, degrees: number): Quaternion => {
  const half = (degrees * Math.PI) / 360;
  const q: Quaternion = [0, 0, 0, Math.cos(half)];
  q[axis] = Math.sin(half);
  return q;
};

/** A glTF quaternion (x, y, z, w) for qY · qX · qZ. */
export function rotation(turn: Solid['turn']): Quaternion | undefined {
  if (!turn) return undefined;
  const [y, x, z = 0] = turn;
  return multiply(multiply(about(1, y), about(0, x)), about(2, z));
}

const pad4 = (n: number) => (n + 3) & ~3;

/** Writes the model as a binary glTF 2.0 file. */
export function toGlb(model: Model3D): Uint8Array {
  const shapes = [...new Set(model.solids.map(({ shape }) => shape))];
  const meshes = shapes.map(unitMesh);
  const chunks: Uint8Array[] = [];
  const bufferViews: object[] = [];
  const accessors: object[] = [];
  let offset = 0;
  const push = (data: Float32Array | Uint16Array, target: number) => {
    const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    const padded = new Uint8Array(pad4(bytes.length));
    padded.set(bytes);
    chunks.push(padded);
    bufferViews.push({
      buffer: 0,
      byteOffset: offset,
      byteLength: bytes.length,
      target,
    });
    offset += padded.length;
    return bufferViews.length - 1;
  };
  const meshAccessors = meshes.map((mesh) => {
    const position = accessors.length;
    accessors.push({
      bufferView: push(new Float32Array(mesh.positions), 34962),
      componentType: 5126,
      count: mesh.positions.length / 3,
      type: 'VEC3',
      min: [-0.5, -0.5, -0.5],
      max: [0.5, 0.5, 0.5],
    });
    accessors.push({
      bufferView: push(new Float32Array(mesh.normals), 34962),
      componentType: 5126,
      count: mesh.normals.length / 3,
      type: 'VEC3',
    });
    accessors.push({
      bufferView: push(new Uint16Array(mesh.indices), 34963),
      componentType: 5123,
      count: mesh.indices.length,
      type: 'SCALAR',
    });
    return position;
  });
  const materials = model.solids.map((solid) => {
    const [r, g, b] = linearColor(solid.color);
    const alpha = 1 - Math.min(0.9, Math.max(0, solid.clear ?? 0));
    const glow = Math.min(1, Math.max(0, solid.glow ?? 0));
    return {
      doubleSided: true,
      pbrMetallicRoughness: {
        baseColorFactor: [r, g, b, alpha],
        metallicFactor: solid.metal ? 0.8 : 0,
        roughnessFactor: solid.metal ? 0.35 : 0.65,
      },
      ...(glow ? { emissiveFactor: [r * glow, g * glow, b * glow] } : {}),
      ...(alpha < 1 ? { alphaMode: 'BLEND' } : {}),
    };
  });
  const gltfMeshes = model.solids.map((solid, i) => {
    const first = meshAccessors[shapes.indexOf(solid.shape)];
    return {
      primitives: [
        {
          attributes: { POSITION: first, NORMAL: first + 1 },
          indices: first + 2,
          material: i,
        },
      ],
    };
  });
  const nodes = model.solids.map((solid, i) => {
    const turn = rotation(solid.turn);
    return {
      mesh: i,
      translation: [...solid.at],
      scale: solid.size.map((s) => Math.max(s, 0.001)),
      ...(turn ? { rotation: turn } : {}),
    };
  });
  const json = {
    asset: { version: '2.0', generator: 'Studytomy practice' },
    scene: 0,
    scenes: [{ nodes: nodes.map((_, i) => i) }],
    nodes,
    meshes: gltfMeshes,
    materials,
    accessors,
    bufferViews,
    buffers: [{ byteLength: offset }],
  };
  const text = new TextEncoder().encode(JSON.stringify(json));
  const jsonLength = pad4(text.length);
  const total = 12 + 8 + jsonLength + 8 + offset;
  const glb = new Uint8Array(total);
  const view = new DataView(glb.buffer);
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, total, true);
  view.setUint32(12, jsonLength, true);
  view.setUint32(16, 0x4e4f534a, true);
  glb.set(text, 20);
  glb.fill(0x20, 20 + text.length, 20 + jsonLength);
  let at = 20 + jsonLength;
  view.setUint32(at, offset, true);
  view.setUint32(at + 4, 0x004e4942, true);
  at += 8;
  for (const chunk of chunks) {
    glb.set(chunk, at);
    at += chunk.length;
  }
  return glb;
}
