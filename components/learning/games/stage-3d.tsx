import {
  Component,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  BoxGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  MathUtils,
  NeutralToneMapping,
  PCFShadowMap,
  Quaternion,
  SphereGeometry,
  Spherical,
  Vector3,
  type BufferGeometry,
  type DirectionalLight,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { rotation, type Model3D, type Solid } from '@/lib/three-d/model';

/*
 * Draws a game's model with Three.js through React Three Fiber, on WebGL2.
 * The parent keeps the flat picture ready and shows it again if this view fails.
 * It draws only when something changes, to save phone batteries.
 */

const START = { yaw: 25, pitch: 22 };
const MIN_DISTANCE = 1.5;
const MAX_DISTANCE = 12;

/** Shared unit shapes. Boxes are built per size so their rounded edges stay even. */
const unit = {
  sphere: new SphereGeometry(0.5, 32, 20),
  cylinder: new CylinderGeometry(0.5, 0.5, 1, 32),
  cone: new ConeGeometry(0.5, 1, 32),
};
const boxes = new Map<string, BufferGeometry>();
/** A box with softly rounded edges, like a wooden toy. Very thin boxes stay sharp. */
function boxGeometry(size: Solid['size']): BufferGeometry {
  const key = size.map((s) => s.toFixed(3)).join(',');
  let geometry = boxes.get(key);
  if (!geometry) {
    const [w, h, d] = size.map((s) => Math.max(s, 0.001));
    const radius = Math.min(0.04, Math.min(w, h, d) * 0.18);
    geometry =
      radius < 0.004
        ? new BoxGeometry(w, h, d)
        : new RoundedBoxGeometry(w, h, d, 3, radius);
    boxes.set(key, geometry);
  }
  return geometry;
}

function SolidMesh({ solid }: { solid: Solid }) {
  const glow = Math.min(1, Math.max(0, solid.glow ?? 0));
  const alpha = 1 - Math.min(0.9, Math.max(0, solid.clear ?? 0));
  const [y = 0, x = 0, z = 0] = solid.turn ?? [];
  const quaternion = useMemo(() => {
    const turn = rotation(solid.turn ? [y, x, z] : undefined);
    return turn ? new Quaternion(...turn) : new Quaternion();
    // The rotation depends only on these three numbers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [y, x, z, !!solid.turn]);
  const box = solid.shape === 'box';
  const scale = box
    ? ([1, 1, 1] as const)
    : (solid.size.map((s) => Math.max(s, 0.001)) as [number, number, number]);
  return (
    <mesh
      geometry={box ? boxGeometry(solid.size) : unit[solid.shape]}
      position={[...solid.at]}
      quaternion={quaternion}
      scale={[...scale]}
      castShadow={alpha > 0.5}
      receiveShadow
    >
      <meshStandardMaterial
        color={solid.color}
        emissive={glow ? solid.color : '#000000'}
        emissiveIntensity={glow * 1.4}
        metalness={solid.metal ? 0.75 : 0}
        roughness={solid.metal ? 0.3 : 0.62}
        transparent={alpha < 1}
        opacity={alpha}
        depthWrite={alpha >= 1}
        side={DoubleSide}
      />
    </mesh>
  );
}

interface Turner {
  turn: (yaw: number, pitch: number, zoom?: number) => void;
}

/** Orbit, zoom and keyboard turns around the model's focus, with no panning. */
function Controls({
  model,
  turner,
}: {
  model: Model3D;
  turner: RefObject<Turner | null>;
}) {
  const { camera, gl, invalidate } = useThree();
  const controls = useMemo(() => {
    const orbit = new OrbitControls(camera, gl.domElement);
    orbit.enablePan = false;
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.12;
    orbit.minDistance = MIN_DISTANCE;
    orbit.maxDistance = MAX_DISTANCE;
    orbit.minPolarAngle = MathUtils.degToRad(10);
    orbit.maxPolarAngle = MathUtils.degToRad(95);
    return orbit;
  }, [camera, gl]);
  useEffect(() => {
    const wake = () => invalidate();
    controls.addEventListener('change', wake);
    return () => {
      controls.removeEventListener('change', wake);
      controls.dispose();
    };
  }, [controls, invalidate]);

  // The first model sets the starting view; later ones keep the learner's angle.
  const placed = useRef(false);
  useLayoutEffect(() => {
    const focus = new Vector3(...(model.focus ?? [0, 0.4, 0]));
    const distance = model.distance ?? 4;
    if (!placed.current) {
      placed.current = true;
      const yaw = MathUtils.degToRad(START.yaw);
      const pitch = MathUtils.degToRad(START.pitch);
      camera.position.set(
        focus.x + distance * Math.cos(pitch) * Math.sin(yaw),
        focus.y + distance * Math.sin(pitch),
        focus.z + distance * Math.cos(pitch) * Math.cos(yaw),
      );
    } else {
      camera.position.add(focus.clone().sub(controls.target));
    }
    controls.target.copy(focus);
    controls.update();
    invalidate();
  }, [model, camera, controls, invalidate]);

  useEffect(() => {
    const offset = new Vector3();
    const spherical = new Spherical();
    turner.current = {
      turn(yaw, pitch, zoom = 0) {
        offset.copy(camera.position).sub(controls.target);
        spherical.setFromVector3(offset);
        spherical.theta += MathUtils.degToRad(yaw);
        spherical.phi = MathUtils.clamp(
          spherical.phi - MathUtils.degToRad(pitch),
          controls.minPolarAngle,
          controls.maxPolarAngle,
        );
        spherical.radius = MathUtils.clamp(
          spherical.radius + zoom,
          MIN_DISTANCE,
          MAX_DISTANCE,
        );
        offset.setFromSpherical(spherical);
        camera.position.copy(controls.target).add(offset);
        controls.update();
        invalidate();
      },
    };
    return () => {
      turner.current = null;
    };
  }, [camera, controls, invalidate, turner]);

  // Damping eases the camera to a stop, so keep drawing until it settles.
  useFrame(() => {
    if (controls.update()) invalidate();
  });
  return null;
}

/** A warm sun with soft shadows, and sky light so shaded faces are never black. */
function Lights({ sky }: { sky?: string }) {
  const sun = useRef<DirectionalLight>(null);
  useLayoutEffect(() => {
    const light = sun.current;
    if (!light) return;
    light.shadow.mapSize.set(1024, 1024);
    Object.assign(light.shadow.camera, {
      left: -3,
      right: 3,
      top: 3,
      bottom: -3,
    });
    light.shadow.camera.updateProjectionMatrix();
    light.shadow.normalBias = 0.02;
    // Soft, lighter shadows read as contact without hiding what is underneath.
    light.shadow.intensity = 0.55;
  }, []);
  return (
    <>
      <hemisphereLight
        args={[new Color(sky ?? '#eaf3ff'), new Color('#b89b72'), 1.6]}
      />
      <directionalLight
        ref={sun}
        position={[2.2, 4.5, 3]}
        intensity={2.4}
        color="#fff6ea"
        castShadow
      />
    </>
  );
}

/** Shows the flat picture again if the 3D view throws while drawing. */
class Fallback extends Component<
  { onFail: (reason: string) => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    this.props.onFail(
      error instanceof Error ? error.message : 'The 3D view could not start.',
    );
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Stage3D({
  model,
  label,
  onFail,
}: {
  model: Model3D;
  label: string;
  onFail: (reason: string) => void;
}) {
  const [ready, setReady] = useState(false);
  const turner = useRef<Turner | null>(null);
  return (
    <div className="ls-game-3d" data-ready={ready ? 'true' : 'false'}>
      <div
        className="ls-game-3d-canvas"
        role="img"
        aria-label={`${label} Use the arrow keys or drag to turn the 3D model.`}
        tabIndex={0}
        onKeyDown={(event) => {
          const moves: Record<string, [number, number, number]> = {
            ArrowLeft: [-15, 0, 0],
            ArrowRight: [15, 0, 0],
            ArrowUp: [0, 10, 0],
            ArrowDown: [0, -10, 0],
            '+': [0, 0, -0.5],
            '=': [0, 0, -0.5],
            '-': [0, 0, 0.5],
          };
          const move = moves[event.key];
          if (!move) return;
          event.preventDefault();
          turner.current?.turn(...move);
        }}
      >
        <Fallback onFail={onFail}>
          <Canvas
            frameloop="demand"
            dpr={[1, 2]}
            shadows={{ type: PCFShadowMap }}
            camera={{ fov: 40, near: 0.05, far: 100 }}
            gl={{
              antialias: false,
              powerPreference: 'low-power',
              toneMapping: NeutralToneMapping,
            }}
            onCreated={() => setReady(true)}
          >
            <color attach="background" args={[model.sky ?? '#e6f0f2']} />
            <Lights sky={model.sky} />
            {model.solids.map((solid, i) => (
              <SolidMesh key={i} solid={solid} />
            ))}
            <Controls model={model} turner={turner} />
          </Canvas>
        </Fallback>
      </div>
      {!ready && <p className="ls-game-3d-status">Loading the 3D view…</p>}
    </div>
  );
}
