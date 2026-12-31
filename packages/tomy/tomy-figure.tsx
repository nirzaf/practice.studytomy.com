import { memo, useEffect, useRef, useState } from 'react';
import { trickPose, type Reaction } from './reaction';
import { easePose, responsePose, type GuideMood } from './pose';
import type { TomyRenderer } from './tomy-gl';
import type { TravelClock } from './tomy-travel';
import { travelPose } from './travel';
import { TomySvg } from './tomy-svg';

/** Calm moods are drawn at 30 frames a second to save battery. */
const CALM: readonly GuideMood[] = ['idle', 'rest'];
/** Falls back to the flat picture when frames take longer than this. */
const SLOW_FRAME_MS = 70;

/**
 * Tomy in 3D where WebGL works, and flat everywhere else. With reduced
 * motion, Tomy changes pose but never moves on its own.
 */
export const TomyFigure = memo(function TomyFigure({
  active = true,
  mood,
  dir,
  still,
  mouth,
  speaking,
  reaction,
  travel = null,
}: {
  active?: boolean;
  mood: GuideMood;
  dir: -1 | 1;
  still: boolean;
  mouth: () => number | null;
  speaking: boolean;
  reaction: Reaction | null;
  /** A journey in progress: legs, arms and face follow its clock. */
  travel?: TravelClock | null;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(false);
  const [ready, setReady] = useState(false);
  const wanted = useRef({
    mood,
    dir,
    still,
    mouth,
    speaking,
    reaction,
    travel,
  });
  const redraw = useRef<() => void>(() => {});
  useEffect(() => {
    wanted.current = { mood, dir, still, mouth, speaking, reaction, travel };
    redraw.current();
  }, [mood, dir, still, mouth, speaking, reaction, travel]);

  useEffect(() => {
    const element = canvas.current;
    if (!element || !active || flat) return;
    let disposed = false;
    let release: (() => void) | undefined;
    void import('./tomy-gl')
      .then(({ createTomyRenderer }) => {
        if (disposed) return;
        const renderer: TomyRenderer | null = createTomyRenderer(element);
        if (!renderer) {
          setFlat(true);
          return;
        }
        let priorMood = wanted.current.mood;
        let entered = performance.now();
        let pose = responsePose(priorMood, 0, 0, wanted.current);
        let painted = pose;
        let frame = 0;
        let last = entered;
        let lastDraw = entered;
        let slow = 0;
        let failed = false;
        const stop = () => {
          if (frame) cancelAnimationFrame(frame);
          frame = 0;
        };
        const fallback = () => {
          failed = true;
          stop();
          setFlat(true);
        };
        const draw = (now: number) => {
          const { mood, dir, still, mouth, speaking, reaction, travel } =
            wanted.current;
          if (priorMood !== mood) {
            priorMood = mood;
            entered = now;
          }
          const target = responsePose(
            mood,
            now / 1_000,
            (now - entered) / 1_000,
            { dir, still },
          );
          // Calm poses skip frames. Ease from the last actual draw and limit
          // the step when the main thread stalls or a tab has been asleep.
          const dt = Math.min(now - lastDraw, SLOW_FRAME_MS) / 1_000;
          pose = still ? target : easePose(pose, target, dt);
          // Match the recording's actual loudness, including pauses between words.
          if (!still) {
            const level = speaking ? mouth() : 0;
            if (level !== null && (speaking || mood !== 'celebrate'))
              pose = { ...pose, mouth: level };
          }
          const journey = !still && travel ? travel.time() : null;
          if (journey !== null && travel)
            pose = travelPose(pose, travel.plan, journey);
          painted = !still && reaction ? trickPose(pose, reaction, now) : pose;
          renderer.draw(painted);
          lastDraw = now;
        };
        const loop = (now: number) => {
          frame = 0;
          const gap = now - last;
          if (disposed || failed || document.hidden || wanted.current.still)
            return;
          if (
            wanted.current.reaction ||
            wanted.current.travel ||
            !CALM.includes(wanted.current.mood) ||
            now - lastDraw > 30
          ) {
            draw(now);
            // Count long gaps between frames; many in a row means a slow device.
            slow = gap > SLOW_FRAME_MS ? slow + 1 : Math.max(0, slow - 1);
            if (slow > 24) return fallback();
          }
          last = now;
          frame = requestAnimationFrame(loop);
        };
        redraw.current = () => {
          if (disposed || failed || document.hidden) return;
          if (wanted.current.still) {
            stop();
            draw(performance.now());
          } else if (!frame) {
            last = performance.now();
            frame = requestAnimationFrame(loop);
          }
        };
        const onVisibility = () => {
          if (document.hidden) return stop();
          if (disposed || failed) return;
          slow = 0;
          renderer.resize();
          draw(performance.now());
          setReady(true);
          if (!wanted.current.still) redraw.current();
        };
        const onLost = (event: Event) => {
          event.preventDefault();
          fallback();
        };
        const resize = new ResizeObserver(([entry]) => {
          if (disposed || failed || document.hidden) return;
          // Changing canvas dimensions clears its buffer. Restore the same
          // pose before paint, even if the next animation frame is skipped.
          if (renderer.resize(entry.contentRect)) renderer.draw(painted);
        });
        release = () => {
          stop();
          resize.disconnect();
          element.removeEventListener('webglcontextlost', onLost);
          document.removeEventListener('visibilitychange', onVisibility);
          redraw.current = () => {};
          renderer.destroy();
        };
        resize.observe(element);
        element.addEventListener('webglcontextlost', onLost);
        document.addEventListener('visibilitychange', onVisibility);
        onVisibility();
      })
      .catch(() => {
        if (!disposed) setFlat(true);
      });
    return () => {
      disposed = true;
      release?.();
      setReady(false);
    };
  }, [active, flat]);

  return (
    <span
      className="tg-figure"
      data-mood={mood}
      data-ready={active && ready && !flat}
    >
      {active && !flat && (
        <canvas ref={canvas} className="tg-canvas" aria-hidden="true" />
      )}
      {(!active || flat || !ready) && <TomySvg mood={mood} dir={dir} />}
    </span>
  );
});
