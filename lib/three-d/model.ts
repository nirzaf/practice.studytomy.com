/**
 * A small, renderer-free description of a 3D scene.
 *
 * Games describe what to show as a list of simple solids. The 3D stage turns
 * the list into Three.js meshes, so no model files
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
  /** Makes a solid glow, such as a light source. Kept low: the lights add to it. */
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

/** A quaternion (x, y, z, w) for qY · qX · qZ. */
export function rotation(turn: Solid['turn']): Quaternion | undefined {
  if (!turn) return undefined;
  const [y, x, z = 0] = turn;
  return multiply(multiply(about(1, y), about(0, x)), about(2, z));
}
