import { useEffect, useRef, useState } from 'react';
import type * as FilamentModule from 'filament';
import { toGlb, type Model3D } from '@/lib/three-d/model';

type Filament = typeof FilamentModule;

declare global {
  interface Window {
    Filament?: Filament;
  }
}

/** Filament is served from /vendor/filament by scripts/copy-filament.ts. */
const SCRIPT = '/vendor/filament/filament.js';

let loading: Promise<Filament> | null = null;

/** Loads the engine once, and only when someone first opens a 3D view. */
export function loadFilament(): Promise<Filament> {
  loading ??= new Promise<Filament>((resolve, reject) => {
    const timer = window.setTimeout(
      () => reject(new Error('The 3D engine took too long to load.')),
      30_000,
    );
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => {
      const engine = window.Filament;
      if (!engine) {
        window.clearTimeout(timer);
        reject(new Error('The 3D engine did not start.'));
        return;
      }
      engine.init([], () => {
        window.clearTimeout(timer);
        // Filament replaces its global with the ready module.
        resolve(window.Filament as Filament);
      });
    };
    script.onerror = () => {
      window.clearTimeout(timer);
      reject(new Error('The 3D engine could not be downloaded.'));
    };
    document.head.appendChild(script);
  }).catch((error: unknown) => {
    loading = null;
    throw error;
  });
  return loading;
}

interface Orbit {
  yaw: number;
  pitch: number;
  distance: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function eyeFor(
  orbit: Orbit,
  focus: readonly number[],
): [number, number, number] {
  const yaw = (orbit.yaw * Math.PI) / 180;
  const pitch = (orbit.pitch * Math.PI) / 180;
  return [
    focus[0] + orbit.distance * Math.cos(pitch) * Math.sin(yaw),
    focus[1] + orbit.distance * Math.sin(pitch),
    focus[2] + orbit.distance * Math.cos(pitch) * Math.cos(yaw),
  ];
}

function skyColor(hex = '#e6f0f2'): [number, number, number, number] {
  const n = Number.parseInt(hex.replace('#', ''), 16) || 0xe6f0f2;
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, 1];
}

/**
 * Draws a game's model with Filament. The parent keeps the flat picture ready,
 * and shows it again if this view reports a failure.
 */
export function Stage3D({
  model,
  label,
  onFail,
}: {
  model: Model3D;
  label: string;
  onFail: (reason: string) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<{
    show: (model: Model3D) => void;
    turn: (yaw: number, pitch: number, zoom?: number) => void;
  } | null>(null);
  const [ready, setReady] = useState(false);
  const latest = useRef(model);
  const failed = useRef(onFail);
  useEffect(() => {
    latest.current = model;
    failed.current = onFail;
  });

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let stopped = false;
    let cleanup = () => {};
    loadFilament()
      .then((F) => {
        if (stopped) return;
        const engine = F.Engine.create(element);
        const scene = engine.createScene();
        const swapChain = engine.createSwapChain();
        const renderer = engine.createRenderer();
        const cameraEntity = F.EntityManager.get().create();
        const camera = engine.createCamera(cameraEntity);
        const view = engine.createView();
        view.setCamera(camera);
        view.setScene(scene);

        const sun = F.EntityManager.get().create();
        F.LightManager.Builder(F.LightManager$Type.SUN)
          .color([1, 0.98, 0.94])
          .intensity(90_000)
          .direction([0.45, -1, -0.6])
          .castShadows(true)
          .build(engine, sun);
        scene.addEntity(sun);
        // Soft light from every side, so shaded faces are never black.
        const ambient = F.IndirectLight.Builder()
          .irradianceSh(1, new Float32Array([1, 1, 1]))
          .intensity(26_000)
          .build(engine);
        scene.setIndirectLight(ambient);

        const loader = engine.createAssetLoader();
        let asset: ReturnType<typeof loader.createAsset> | null = null;
        let focus: readonly number[] = [0, 0.4, 0];
        const orbit: Orbit = { yaw: 25, pitch: 22, distance: 4 };
        let frames = 0;
        let raf = 0;

        const place = () => {
          const width = Math.max(
            1,
            Math.round(element.clientWidth * Math.min(2, devicePixelRatio)),
          );
          const height = Math.max(
            1,
            Math.round(element.clientHeight * Math.min(2, devicePixelRatio)),
          );
          if (element.width !== width || element.height !== height) {
            element.width = width;
            element.height = height;
          }
          view.setViewport([0, 0, width, height]);
          camera.setProjectionFov(
            40,
            width / height,
            0.05,
            100,
            F.Camera$Fov.VERTICAL,
          );
          camera.lookAt(
            eyeFor(orbit, focus),
            [focus[0], focus[1], focus[2]],
            [0, 1, 0],
          );
        };
        // Draws only while something is changing, to save the battery.
        const draw = () => {
          raf = 0;
          place();
          renderer.render(swapChain, view);
          frames -= 1;
          if (frames > 0) raf = requestAnimationFrame(draw);
        };
        const wake = (count = 4) => {
          frames = Math.max(frames, count);
          if (!raf) raf = requestAnimationFrame(draw);
        };

        world.current = {
          show(next) {
            if (asset) {
              scene.removeEntities(asset.getEntities());
              loader.destroyAsset(asset);
            }
            asset = loader.createAsset(toGlb(next));
            asset.loadResources(
              () => wake(6),
              () => {},
              null,
              null,
            );
            scene.addEntities(asset.getEntities());
            focus = next.focus ?? [0, 0.4, 0];
            orbit.distance = next.distance ?? orbit.distance;
            renderer.setClearOptions({
              clearColor: skyColor(next.sky),
              clear: true,
            });
            wake(8);
          },
          turn(yaw, pitch, zoom = 0) {
            orbit.yaw = (orbit.yaw + yaw) % 360;
            orbit.pitch = clamp(orbit.pitch + pitch, -5, 80);
            orbit.distance = clamp(orbit.distance + zoom, 1.5, 12);
            wake(2);
          },
        };
        world.current.show(latest.current);
        const resize = new ResizeObserver(() => wake(2));
        resize.observe(element);
        setReady(true);

        cleanup = () => {
          resize.disconnect();
          if (raf) cancelAnimationFrame(raf);
          world.current = null;
          if (asset) {
            scene.removeEntities(asset.getEntities());
            loader.destroyAsset(asset);
          }
          loader.delete();
          F.Engine.destroy(engine);
        };
      })
      .catch((error: unknown) => {
        if (!stopped)
          failed.current(
            error instanceof Error
              ? error.message
              : 'The 3D view could not start.',
          );
      });
    return () => {
      stopped = true;
      cleanup();
    };
  }, []);

  useEffect(() => {
    world.current?.show(model);
  }, [model]);

  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  return (
    <div className="ls-game-3d" data-ready={ready ? 'true' : 'false'}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={`${label} Use the arrow keys or drag to turn the 3D model.`}
        tabIndex={0}
        onPointerDown={(event) => {
          drag.current = {
            x: event.clientX,
            y: event.clientY,
            id: event.pointerId,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const start = drag.current;
          if (!start || start.id !== event.pointerId) return;
          world.current?.turn(
            (start.x - event.clientX) * 0.4,
            (event.clientY - start.y) * 0.3,
          );
          drag.current = { ...start, x: event.clientX, y: event.clientY };
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onWheel={(event) =>
          world.current?.turn(0, 0, event.deltaY > 0 ? 0.4 : -0.4)
        }
        onKeyDown={(event) => {
          const moves: Record<string, [number, number, number]> = {
            ArrowLeft: [-15, 0, 0],
            ArrowRight: [15, 0, 0],
            ArrowUp: [0, 10, 0],
            ArrowDown: [0, -10, 0],
            '+': [0, 0, -0.5],
            '-': [0, 0, 0.5],
          };
          const move = moves[event.key];
          if (!move) return;
          event.preventDefault();
          world.current?.turn(...move);
        }}
      />
      {!ready && <p className="ls-game-3d-status">Loading the 3D view…</p>}
    </div>
  );
}
