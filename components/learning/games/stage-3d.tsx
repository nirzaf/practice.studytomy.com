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
  BackSide,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  FrontSide,
  MathUtils,
  NeutralToneMapping,
  PCFShadowMap,
  PMREMGenerator,
  Quaternion,
  SphereGeometry,
  Spherical,
  Vector3,
  type DirectionalLight,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { solidFinish, solidShape } from '@/lib/three-d/geometry';
import { planetTexture } from '@/lib/three-d/planet-texture';
import { PRINT_FONT, printTexture } from '@/lib/three-d/print-texture';
import {
  rotation,
  type Lamp,
  type Lighting,
  type Model3D,
  type Print,
  type Solid,
} from '@/lib/three-d/model';

/*
 * Draws a game's model with Three.js through React Three Fiber, on WebGL2.
 * The parent keeps the flat picture ready and shows it again if this view fails.
 * It draws only when something changes, to save phone batteries.
 */

const START = { yaw: 25, pitch: 22 };
const MIN_DISTANCE = 1.5;
const MAX_DISTANCE = 12;
/** Point lights cost every pixel a little, so a scene may use only a few. */
const MAX_LAMPS = 4;

function SolidMesh({ solid }: { solid: Solid }) {
  const finish = solidFinish(solid);
  const map = useMemo(
    () => (solid.surface ? planetTexture(solid.surface) : null),
    [solid.surface],
  );
  useEffect(() => () => map?.dispose(), [map]);
  const [y = 0, x = 0, z = 0] = solid.turn ?? [];
  const quaternion = useMemo(() => {
    const turn = rotation(solid.turn ? [y, x, z] : undefined);
    return turn ? new Quaternion(...turn) : new Quaternion();
    // The rotation depends only on these three numbers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [y, x, z, !!solid.turn]);
  const shape = solidShape(solid);
  const see = finish.opacity < 1;
  return (
    <mesh
      geometry={shape.geometry}
      position={[...solid.at]}
      quaternion={quaternion}
      scale={[...shape.scale]}
      castShadow={solid.castShadow ?? finish.opacity > 0.5}
      receiveShadow
    >
      <meshStandardMaterial
        color={map ? '#ffffff' : solid.color}
        map={map}
        emissiveMap={map}
        emissive={finish.glow ? (map ? '#ffffff' : solid.color) : '#000000'}
        emissiveIntensity={finish.glow * 1.4}
        metalness={finish.metalness}
        roughness={finish.roughness}
        flatShading={shape.flat}
        transparent={see}
        opacity={finish.opacity}
        depthWrite={!see}
        // Closed shapes only need their outside; flat panels need both faces.
        side={
          solid.shape === 'box' && Math.min(...solid.size) > 0.004
            ? FrontSide
            : DoubleSide
        }
      />
      {solid.print && <Printed print={solid.print} size={solid.size} />}
    </mesh>
  );
}

/** A see-through sheet of ink lying just above one face of a box. */
function Printed({
  print,
  size: [w, h, d],
}: {
  print: Print;
  size: Solid['size'];
}) {
  const invalidate = useThree((state) => state.invalidate);
  const { text, ink, letters, face } = print;
  const [columns, rows] = print.grid ?? [];
  const tall = face === 'top' ? d : h;
  const texture = useMemo(
    () =>
      printTexture(
        {
          text,
          ink,
          letters,
          grid: columns && rows ? [columns, rows] : undefined,
        },
        w,
        tall,
      ),
    [text, ink, letters, columns, rows, w, tall],
  );
  useEffect(() => {
    let live = true;
    // The site font may still be arriving. Draw the words again once it is in.
    if (text && !document.fonts.check(PRINT_FONT))
      void document.fonts.load(PRINT_FONT).then(() => {
        if (!live) return;
        texture?.redraw();
        invalidate();
      });
    return () => {
      live = false;
      texture?.map.dispose();
    };
  }, [texture, text, invalidate]);
  if (!texture) return null;
  return (
    <mesh
      position={face === 'top' ? [0, h / 2 + 0.003, 0] : [0, 0, d / 2 + 0.003]}
      rotation={face === 'top' ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}
      receiveShadow
    >
      <planeGeometry args={[w, tall]} />
      <meshStandardMaterial
        map={texture.map}
        transparent
        depthWrite={false}
        roughness={0.8}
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

interface Rig {
  readonly sky: number;
  readonly ground: string;
  readonly sun: number;
  readonly sunColor: string;
  /** How strongly the soft room reflections show, or 0 for none. */
  readonly env: number;
}
const RIGS: Readonly<Record<Lighting, Rig>> = {
  day: { sky: 1.6, ground: '#b89b72', sun: 2.4, sunColor: '#fff6ea', env: 0 },
  studio: {
    sky: 1.05,
    ground: '#a58a66',
    sun: 2.3,
    sunColor: '#fff3e2',
    env: 0.55,
  },
  stage: {
    sky: 0.55,
    ground: '#1a1526',
    sun: 0.9,
    sunColor: '#c9d4ff',
    env: 0.2,
  },
  night: {
    sky: 0.4,
    ground: '#141a2b',
    sun: 0.6,
    sunColor: '#b9c8ff',
    env: 0.12,
  },
};

/** A warm sun with soft shadows, and sky light so shaded faces are never black. */
function Lights({ model }: { model: Model3D }) {
  const rig = RIGS[model.lighting ?? 'day'];
  const span = model.shadowSpan ?? 3;
  const [fx, , fz] = model.focus ?? [0, 0.4, 0];
  const [sx, sy, sz] = model.sun ?? [2.2, 4.5, 3];
  const sun = useRef<DirectionalLight>(null);
  useLayoutEffect(() => {
    const light = sun.current;
    if (!light) return;
    light.shadow.mapSize.set(span > 3 ? 2048 : 1024, span > 3 ? 2048 : 1024);
    Object.assign(light.shadow.camera, {
      left: -span,
      right: span,
      top: span,
      bottom: -span,
      far: 40,
    });
    light.shadow.camera.updateProjectionMatrix();
    light.shadow.normalBias = 0.02;
    // Soft, lighter shadows read as contact without hiding what is underneath.
    light.shadow.intensity = model.lighting === 'stage' ? 0.75 : 0.55;
    light.target.position.set(fx, 0, fz);
    light.target.updateMatrixWorld();
  }, [span, model.lighting, fx, fz]);
  const scale = Math.max(1, span / 3);
  return (
    <>
      <hemisphereLight
        args={[
          new Color(model.sky ?? '#eaf3ff'),
          new Color(rig.ground),
          rig.sky,
        ]}
      />
      <directionalLight
        ref={sun}
        position={[fx + sx * scale, sy * scale, fz + sz * scale]}
        intensity={rig.sun}
        color={rig.sunColor}
        castShadow
      />
      {(model.lamps ?? []).slice(0, MAX_LAMPS).map((lamp, i) => (
        <LampLight key={i} lamp={lamp} />
      ))}
      {rig.env > 0 && <Reflections strength={rig.env} />}
    </>
  );
}

function LampLight({ lamp }: { lamp: Lamp }) {
  return (
    <pointLight
      position={[...lamp.at]}
      color={lamp.color}
      intensity={Math.max(0, lamp.power) * 3}
      distance={lamp.reach ?? 4}
      decay={2}
    />
  );
}

/** Soft reflections from a simple built-in room, so no image has to download. */
function Reflections({ strength }: { strength: number }) {
  const { gl, scene, invalidate } = useThree();
  useEffect(() => {
    const generator = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const texture = generator.fromScene(room, 0.04).texture;
    scene.environment = texture;
    scene.environmentIntensity = strength;
    invalidate();
    return () => {
      scene.environment = null;
      texture.dispose();
      generator.dispose();
      room.traverse((part) => {
        if ('geometry' in part && part.geometry) {
          (part.geometry as { dispose: () => void }).dispose();
        }
      });
    };
  }, [gl, scene, strength, invalidate]);
  return null;
}

// A single draw call, fixed in the sky while the learner turns the model.
function StarField() {
  const stars = useMemo(() => {
    const coords = [];
    const colours = [];
    // A spherical spiral keeps these evenly spaced, with deterministic jitter.
    for (let i = 0; i < 2800; i++) {
      const a = i * 2.399963 + Math.sin(i * 1.31) * 0.026;
      const y = (i + 0.5) / 1400 - 1;
      const r = Math.sqrt(1 - y * y);
      coords.push(45 * r * Math.cos(a), 45 * y, 45 * r * Math.sin(a));
      const light = 0.27 + 0.71 * Math.cos(71 * i) ** 4;
      colours.push(0.84 * light, 0.92 * light, light);
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(coords, 3));
    geo.setAttribute('color', new Float32BufferAttribute(colours, 3));
    return geo;
  }, []);
  useEffect(() => () => stars.dispose(), [stars]);
  return (
    <points geometry={stars}>
      <pointsMaterial
        vertexColors
        size={1.4}
        sizeAttenuation={false}
        toneMapped={false}
      />
    </points>
  );
}

/** A large sky that fades from the horizon colour to the sky colour overhead. */
function SkyDome({ top, horizon }: { top: string; horizon: string }) {
  const geometry = useMemo(() => {
    const dome = new SphereGeometry(60, 24, 16);
    const high = new Color(top);
    const low = new Color(horizon);
    const position = dome.getAttribute('position');
    const colours: number[] = [];
    const mix = new Color();
    for (let i = 0; i < position.count; i++) {
      const t = MathUtils.smoothstep(position.getY(i) / 60, -0.05, 0.55);
      mix.copy(low).lerp(high, t);
      colours.push(mix.r, mix.g, mix.b);
    }
    dome.setAttribute('color', new Float32BufferAttribute(colours, 3));
    return dome;
  }, [top, horizon]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} renderOrder={-1}>
      <meshBasicMaterial
        vertexColors
        side={BackSide}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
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
            camera={{ fov: 40, near: 0.05, far: 140 }}
            gl={{
              antialias: true,
              powerPreference: 'low-power',
              toneMapping: NeutralToneMapping,
            }}
            onCreated={() => setReady(true)}
          >
            <color attach="background" args={[model.sky ?? '#e6f0f2']} />
            {model.horizon && (
              <SkyDome top={model.sky ?? '#e6f0f2'} horizon={model.horizon} />
            )}
            {model.stars && <StarField />}
            <Lights model={model} />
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
