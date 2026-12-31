import type { Position, Viewport } from './position';

export type Gait = 'walk' | 'run' | 'jump';
export const travelAnimation = 'tomy-travel';

const limit = (n: number, max: number) => Math.max(0, Math.min(n, max));

/** Plan once per destination. An interrupted journey starts at its visible
 * position; only a viewport change may pull an off-screen start inside. */
export function planTravel(start: Position, end: Position, view: Viewport) {
  const from = {
    x: limit(start.x, view.width - view.size),
    y: limit(start.y, view.height - view.size),
  };
  const dx = end.x - from.x,
    dy = end.y - from.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 1) return null;
  const gait: Gait =
    Math.abs(dy) > Math.max(32, Math.abs(dx) * 0.6)
      ? 'jump'
      : distance > view.size
        ? 'run'
        : 'walk';
  const duration = Math.round(
    Math.max(
      205,
      Math.min(
        1450,
        (gait === 'jump' ? 310 : 140) +
          distance * (gait === 'walk' ? 3.2 : 1.1),
      ),
    ),
  );
  const dir: -1 | 1 =
    Math.abs(dx) > 2 ? (dx < 0 ? -1 : 1) : end.x > view.width / 2 ? -1 : 1;
  // Reserve the top margin, including when a higher landing is close to the edge.
  const lift =
    gait === 'jump'
      ? Math.max(0, Math.min(32, distance * 0.14, from.y - 4, end.y - 4))
      : 0;
  const steps = Math.max(
    1,
    Math.min(
      6,
      Math.round(distance / (view.size * (gait === 'run' ? 0.95 : 0.48))),
    ),
  );
  const offsets = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
  const frames = offsets.map((t) => {
    const p = t * t * (3 - 2 * t);
    return {
      offset: t,
      translate: `${(p - 1) * dx}px ${(p - 1) * dy - 4 * lift * p * (1 - p)}px`,
    };
  });
  return { gait, dir, duration, steps, frames };
}

export type Travel = NonNullable<ReturnType<typeof planTravel>> & {
  animation: Animation;
};
