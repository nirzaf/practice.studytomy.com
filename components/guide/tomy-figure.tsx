import { useEffect, useRef, useState } from 'react';
import { easePose, poseAt, type GuideMood } from '@/lib/guide/pose';
import { createTomyRenderer } from './tomy-gl';
import { TomySvg } from './tomy-svg';

/** Calm moods are drawn at 30 frames a second to save battery. */
const CALM: readonly GuideMood[] = ['idle', 'rest'];
/** Falls back to the flat picture when frames take longer than this. */
const SLOW_FRAME_MS = 70;

/**
 * Tomy in 3D where WebGL works, and flat everywhere else. With reduced
 * motion, Tomy changes pose but never moves on its own.
 */
export function TomyFigure({
  mood,
  dir,
  still,
}: {
  mood: GuideMood;
  dir: -1 | 1;
  still: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(false);
  const [ready, setReady] = useState(false);
  const wanted = useRef({ mood, dir, still });
  const redraw = useRef<() => void>(() => {});
  wanted.current = { mood, dir, still };

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const renderer = createTomyRenderer(element);
    if (!renderer) {
      setFlat(true);
      return;
    }
    let pose = poseAt(wanted.current.mood, 0, wanted.current);
    let frame = 0;
    let last = performance.now();
    let lastDraw = 0;
    let slow = 0;
    const draw = (now: number) => {
      const { mood, dir, still } = wanted.current;
      const target = poseAt(mood, now / 1_000, { dir, still });
      pose = still ? target : easePose(pose, target, (now - last) / 1_000);
      renderer.draw(pose);
      lastDraw = now;
    };
    const loop = (now: number) => {
      frame = 0;
      const gap = now - last;
      if (wanted.current.still) return;
      if (!CALM.includes(wanted.current.mood) || now - lastDraw > 30) {
        draw(now);
        // Count long gaps between frames; many in a row means a slow device.
        slow = gap > SLOW_FRAME_MS ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 24 && !document.hidden) {
          setFlat(true);
          return;
        }
      }
      last = now;
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      if (frame || document.hidden) return;
      last = performance.now();
      if (wanted.current.still) draw(last);
      else frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };
    redraw.current = () => {
      renderer.resize();
      if (wanted.current.still) draw(performance.now());
      else start();
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    const onLost = (event: Event) => {
      event.preventDefault();
      stop();
      setFlat(true);
    };
    const resize = new ResizeObserver(() => redraw.current());
    resize.observe(element);
    element.addEventListener('webglcontextlost', onLost);
    document.addEventListener('visibilitychange', onVisibility);
    draw(performance.now());
    setReady(true);
    start();
    return () => {
      stop();
      resize.disconnect();
      element.removeEventListener('webglcontextlost', onLost);
      document.removeEventListener('visibilitychange', onVisibility);
      redraw.current = () => {};
      renderer.destroy();
    };
  }, []);

  // A new mood, direction or motion setting needs a fresh frame.
  useEffect(() => redraw.current(), [mood, dir, still]);

  return (
    <span className="tg-figure" data-mood={mood} data-ready={ready && !flat}>
      {!flat && (
        <canvas ref={canvas} className="tg-canvas" aria-hidden="true" />
      )}
      {(flat || !ready) && <TomySvg mood={mood} dir={dir} />}
    </span>
  );
}
