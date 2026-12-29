import { items } from '@/lib/games/level';
import {
  EMITS,
  SCREEN,
  THINGS,
  cardsOf,
  firstBlock,
  holesOf,
  shadowSize,
} from '@/lib/games/lightkeepers';
import type { Model3D, Solid } from '@/lib/three-d/model';
import {
  Arrow,
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

const beam = '#f2a900';
const dark = '#14213d';

const thingColour: Readonly<Record<string, string>> = {
  torch: '#3a7bd5',
  moon: '#d9d9d9',
  mirror: '#bfe3f7',
  tv: '#33475a',
  flame: '#ff8c1a',
  diamond: '#e0f7ff',
  kettle: '#c9d4db',
  bulb: '#ffe066',
};

function Lamp({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r="16"
        fill="#ffe066"
        stroke={ink}
        strokeWidth="2"
      />
      <rect x={x - 26} y={y - 8} width="12" height="16" fill="#33475a" />
    </g>
  );
}

function Eye({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path
        d={`M${x - 22} ${y}q22-18 44 0q-22 18-44 0z`}
        fill="#fff"
        stroke={ink}
        strokeWidth="2"
      />
      <circle cx={x} cy={y} r="7" fill="#3a7bd5" />
      <circle cx={x} cy={y} r="3" fill={ink} />
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const { mode, goal } = level;

  if (mode === 'sources') {
    const things = items(goal.items);
    return (
      <>
        <rect width="480" height="260" fill={dark} />
        <rect
          x="20"
          y="40"
          width="210"
          height="170"
          rx="12"
          fill="#22335a"
          stroke="#ffe066"
          strokeWidth="2"
        />
        <rect
          x="250"
          y="40"
          width="210"
          height="170"
          rx="12"
          fill="#22335a"
          stroke="#8fa3b0"
          strokeWidth="2"
        />
        <Label x={125} y={30} size={14} fill="#fff">
          Makes its own light
        </Label>
        <Label x={355} y={30} size={14} fill="#fff">
          Reflects light
        </Label>
        {things.map((thing) => {
          const inEmit = setup[thing] === 'emits';
          const list2 = things.filter((t) => (setup[t] === 'emits') === inEmit);
          const n = list2.indexOf(thing);
          const x = (inEmit ? 70 : 300) + (n % 2) * 110;
          const y = 90 + Math.floor(n / 2) * 72;
          const glowing = EMITS.has(thing);
          return (
            <g key={thing}>
              {glowing && (
                <circle cx={x} cy={y} r="26" fill="#ffe066" opacity="0.3" />
              )}
              <circle
                cx={x}
                cy={y}
                r="16"
                fill={thingColour[thing]}
                stroke="#fff"
                strokeWidth="2"
              />
              {tested && (
                <Label x={x} y={y + 5} size={14}>
                  {glowing === inEmit ? '✓' : '?'}
                </Label>
              )}
              <Lines
                x={x}
                y={y + 34}
                text={THINGS[thing]}
                size={11}
                width={14}
                fill="#fff"
              />
            </g>
          );
        })}
      </>
    );
  }

  if (mode === 'tunnel') {
    const holes = holesOf(goal);
    const cards = cardsOf(setup);
    const block = firstBlock(goal, setup);
    const endX = !tested ? 60 : block < 0 ? 420 : 130 + block * 110;
    return (
      <>
        <rect width="480" height="260" fill="#f2efe6" />
        <line
          x1="40"
          y1="130"
          x2="440"
          y2="130"
          stroke="#8fa3b0"
          strokeDasharray="4 6"
        />
        <Lamp x={40} y={130} />
        {holes.map((hole, i) => {
          const y = 130 - (hole + cards[i]) * 2.4;
          return (
            <g key={i}>
              <rect
                x={124 + i * 110}
                y="40"
                width="12"
                height="180"
                fill="#b07a43"
              />
              <rect
                x={124 + i * 110}
                y={y - 8}
                width="12"
                height="16"
                fill="#f2efe6"
              />
              <Label
                x={130 + i * 110}
                y={240}
                size={13}
              >{`Card ${i + 1}`}</Label>
            </g>
          );
        })}
        <rect
          x="430"
          y="60"
          width="14"
          height="140"
          fill={tested && block < 0 ? '#ffe066' : '#fff'}
          stroke={ink}
        />
        {tested && <Arrow from={[58, 130]} to={[endX, 130]} color={beam} />}
        <Label x={437} y={50} size={13}>
          Screen
        </Label>
      </>
    );
  }

  if (mode === 'seeing') {
    const lit = setup.start === 'lamp';
    return (
      <>
        <rect width="480" height="260" fill={dark} />
        <Lamp x={70} y={60} />
        <rect
          x="200"
          y="170"
          width="70"
          height="46"
          rx="4"
          fill={lit ? '#e8772e' : '#5a3a20'}
        />
        <Label x={235} y={236} size={13} fill="#fff">
          Book
        </Label>
        <Eye x={410} y={100} />
        {setup.path === 'lamp-book-eye' && (
          <>
            <Arrow from={[90, 72]} to={[218, 168]} color={beam} />
            <Arrow from={[260, 168]} to={[388, 108]} color={beam} />
          </>
        )}
        {setup.path === 'eye-book' && (
          <Arrow from={[388, 108]} to={[260, 168]} color="#ff6b6b" />
        )}
        {setup.path === 'book-lamp' && (
          <Arrow from={[218, 168]} to={[90, 72]} color="#ff6b6b" />
        )}
        <Label x={240} y={30} size={14} fill="#fff">
          {setup.dark === 'see'
            ? 'Lamp off: book visible?'
            : 'Lamp off: book in darkness'}
        </Label>
      </>
    );
  }

  if (mode === 'puppet') {
    const distance = Number(setup.distance);
    const size = shadowSize(Number(goal.puppet), distance);
    const scale = 0.9;
    const px = 40 + distance;
    const screenX = 40 + SCREEN;
    const shade =
      setup.material === 'opaque'
        ? 0.85
        : setup.material === 'tracing'
          ? 0.35
          : 0.05;
    const h = Number(goal.puppet) * scale;
    const sh = Math.min(240, size * scale);
    return (
      <>
        <rect width="480" height="260" fill="#2b2140" />
        <Lamp x={40} y={130} />
        <line
          x1="40"
          y1="130"
          x2={screenX}
          y2={130 - sh / 2}
          stroke={beam}
          strokeDasharray="4 6"
        />
        <line
          x1="40"
          y1="130"
          x2={screenX}
          y2={130 + sh / 2}
          stroke={beam}
          strokeDasharray="4 6"
        />
        <rect x={screenX} y="10" width="16" height="240" fill="#fff" />
        <rect
          x={screenX}
          y={130 - sh / 2}
          width="16"
          height={sh}
          fill={`rgba(20,20,30,${shade})`}
        />
        <rect
          x={px - 4}
          y={130 - h / 2}
          width="8"
          height={h}
          fill={
            setup.material === 'clear'
              ? '#bfe3f7'
              : setup.material === 'tracing'
                ? '#f4f1ea'
                : '#e8772e'
          }
        />
        <Label x={px} y={250} size={12} fill="#fff">{`${distance} cm`}</Label>
        <Label x={240} y={24} size={14} fill="#fff">
          {tested
            ? `Shadow: about ${size} cm tall`
            : `Goal: about ${goal.target} cm`}
        </Label>
      </>
    );
  }

  if (mode === 'mirror') {
    const incidence = Number(goal.incidence);
    const angle = Number(setup.angle);
    const centre: [number, number] = [240, 210];
    const len = 150;
    const toPoint = (deg: number, side: number): [number, number] => [
      centre[0] + side * Math.sin((deg * Math.PI) / 180) * len,
      centre[1] - Math.cos((deg * Math.PI) / 180) * len,
    ];
    const start = toPoint(incidence, -1);
    const out = toPoint(angle, setup.side === 'opposite' ? 1 : -1);
    return (
      <>
        <rect width="480" height="260" fill="#f2efe6" />
        <rect
          x="60"
          y="210"
          width="360"
          height="10"
          fill="#bfe3f7"
          stroke={ink}
        />
        {list(18).map((i) => (
          <line
            key={i}
            x1={62 + i * 20}
            y1="220"
            x2={52 + i * 20}
            y2="232"
            stroke={ink}
          />
        ))}
        <line
          x1="240"
          y1="210"
          x2="240"
          y2="40"
          stroke={ink}
          strokeDasharray="6 6"
        />
        <Label x={256} y={46} size={12} anchor="start">
          normal
        </Label>
        <Arrow from={start} to={[centre[0] - 4, centre[1] - 6]} color={beam} />
        {setup.arrow === 'away' ? (
          <Arrow
            from={[centre[0] + 4, centre[1] - 6]}
            to={out}
            color="#b54708"
          />
        ) : (
          <Arrow
            from={out}
            to={[centre[0] + 4, centre[1] - 6]}
            color="#b54708"
          />
        )}
        <Label x={200} y={150} size={13}>{`${incidence}°`}</Label>
        <Label
          x={setup.side === 'opposite' ? 286 : 170}
          y={120}
          size={13}
        >{`${angle}°`}</Label>
        <Label x={240} y={250} size={13}>
          Plane mirror
        </Label>
      </>
    );
  }

  if (mode === 'surfaces') {
    const panel = (
      x: number,
      label: string,
      rough: boolean,
      chosen: boolean,
    ) => (
      <g key={label}>
        <rect
          x={x}
          y="190"
          width="120"
          height="16"
          fill={rough ? '#a14e2f' : '#bfe3f7'}
          stroke={chosen ? '#b54708' : ink}
          strokeWidth={chosen ? 4 : 1}
        />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Arrow
              from={[x + 10 + i * 20, 70]}
              to={[x + 40 + i * 20, 186]}
              color={beam}
            />
            {tested && (
              <Arrow
                from={[x + 44 + i * 20, 186]}
                to={
                  rough
                    ? [x + 50 + i * 30 + (i - 1) * 40, 100 + i * 30]
                    : [x + 74 + i * 20, 70]
                }
                color="#b54708"
              />
            )}
          </g>
        ))}
        <Label x={x + 60} y={230} size={13}>
          {label}
        </Label>
      </g>
    );
    return (
      <>
        <rect width="480" height="260" fill="#f2efe6" />
        {panel(20, 'Mirror', false, setup.surface === 'mirror')}
        {panel(180, 'Brick wall', true, setup.surface === 'brick')}
        {panel(340, 'Wooden board', true, setup.surface === 'wood')}
      </>
    );
  }

  if (mode === 'visibility') {
    const coat: Record<string, string> = {
      fluorescent: '#d4ff3a',
      dark: '#2b2b2b',
      strip: '#2b2b2b',
      fabric: '#ff6bd6',
    };
    return (
      <>
        <rect width="240" height="260" fill="#cfe8f3" />
        <rect x="240" width="240" height="260" fill="#0b132b" />
        <rect y="200" width="480" height="60" fill="#55606b" />
        {[0, 1].map((i) => {
          const choice = String(i ? setup.night : setup.day);
          const x = i ? 360 : 120;
          return (
            <g key={i}>
              <circle cx={x} cy="96" r="14" fill="#c98b5e" />
              <rect
                x={x - 18}
                y="112"
                width="36"
                height="60"
                rx="8"
                fill={coat[choice]}
              />
              {choice === 'strip' && (
                <rect
                  x={x - 18}
                  y="140"
                  width="36"
                  height="8"
                  fill={tested ? '#fff' : '#cfd8dc'}
                />
              )}
              <rect x={x - 14} y="172" width="10" height="28" fill="#33475a" />
              <rect x={x + 4} y="172" width="10" height="28" fill="#33475a" />
            </g>
          );
        })}
        <path d="M480 150l-60-30v60z" fill="#ffe066" opacity="0.4" />
        {tested && setup.night === 'strip' && (
          <Arrow from={[384, 144]} to={[460, 144]} color="#ffe066" />
        )}
        <Label x={120} y={30} size={14}>
          Day
        </Label>
        <Label x={360} y={30} size={14} fill="#fff">
          Night, car headlights
        </Label>
        <Label x={240} y={248} size={12} fill="#fff">
          Model only: not a measured safety guarantee
        </Label>
      </>
    );
  }

  if (mode === 'rescue') {
    const top = Number(setup.top);
    const bottom = Number(setup.bottom);
    const mirrorLine = (cx: number, cy: number, tilt: number) => {
      const rad = (tilt * Math.PI) / 180;
      return (
        <line
          x1={cx - Math.cos(rad) * 22}
          y1={cy + Math.sin(rad) * 22}
          x2={cx + Math.cos(rad) * 22}
          y2={cy - Math.sin(rad) * 22}
          stroke="#2f80c2"
          strokeWidth="6"
        />
      );
    };
    const ok1 = top === 45;
    const ok2 = ok1 && bottom === 45;
    return (
      <>
        <rect width="480" height="260" fill="#f2efe6" />
        <rect x="150" y="70" width="40" height="190" fill="#8a8f94" />
        <Label x={170} y={60} size={12}>
          Wall
        </Label>
        <circle cx="70" cy="40" r="20" fill="#e8772e" />
        <Label x={70} y={80} size={12}>
          Sculpture
        </Label>
        <rect
          x="260"
          y="20"
          width="44"
          height="200"
          fill="none"
          stroke="#b07a43"
          strokeWidth="6"
        />
        {mirrorLine(282, 40, 180 - top)}
        {mirrorLine(282, 200, 180 - bottom)}
        <Eye x={400} y={200} />
        {tested && (
          <>
            <Arrow from={[92, 40]} to={[276, 40]} color={beam} />
            {ok1 && <Arrow from={[282, 46]} to={[282, 194]} color={beam} />}
            {ok2 && <Arrow from={[288, 200]} to={[376, 200]} color={beam} />}
          </>
        )}
      </>
    );
  }

  // The lake.
  const calm = setup.water === 'calm';
  return (
    <>
      <rect width="480" height="130" fill="#cfe8f3" />
      <rect
        y="130"
        width="480"
        height="130"
        fill={calm ? '#5aa1c9' : '#4a8ab0'}
      />
      {[100, 240, 380].map((x) => (
        <g key={x}>
          <rect x={x - 5} y="90" width="10" height="40" fill="#6b4a32" />
          <path d={`M${x - 30} 95l30-70 30 70z`} fill="#2f7d4a" />
          {calm ? (
            <g opacity={setup.image === 'upside' ? 0.6 : 0.3}>
              <rect x={x - 5} y="130" width="10" height="40" fill="#6b4a32" />
              <path
                d={
                  setup.image === 'upside'
                    ? `M${x - 30} 165l30 70 30-70z`
                    : `M${x - 30} 235l30-70 30 70z`
                }
                fill="#2f7d4a"
              />
            </g>
          ) : (
            list(5).map((i) => (
              <path
                key={i}
                d={`M${x - 30 + i * 6} ${150 + i * 16}q8-6 16 0t16 0`}
                fill="none"
                stroke="#2f7d4a"
                strokeWidth="3"
                opacity="0.5"
              />
            ))
          )}
        </g>
      ))}
      <Label x={240} y={250} size={13} fill="#fff">
        {calm ? 'Calm water' : 'Windy, rippled water'}
      </Label>
    </>
  );
}

const ball = (at: Solid['at'], d: number, color: string, glow = 0): Solid => ({
  shape: 'sphere',
  at,
  size: [d, d, d],
  color,
  glow,
});
const block = (
  at: Solid['at'],
  size: Solid['size'],
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({
  shape: 'box',
  at,
  size,
  color,
  ...extra,
});
/** A thin beam from one point to another, drawn as a stretched box. */
function ray(
  from: readonly [number, number, number],
  to: readonly [number, number, number],
  color = beam,
): Solid {
  const [dx, dy, dz] = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const length = Math.hypot(dx, dy, dz);
  const yaw = (Math.atan2(-dz, dx) * 180) / Math.PI;
  const pitch = (Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI;
  return {
    shape: 'box',
    at: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2],
    size: [length, 0.03, 0.03],
    color,
    glow: 0.6,
    // Raise the beam about Z first, then swing it about the vertical axis.
    turn: [yaw, 0, pitch],
  };
}

/** The museum exhibits as solid models. Rays are drawn as thin glowing beams. */
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const tested = wasTested(outcome);
  const { mode, goal } = level;
  const floor = block([0, -0.05, 0], [5, 0.1, 2.4], '#d9cbb3');
  if (mode === 'tunnel') {
    const holes = holesOf(goal);
    const cards = cardsOf(setup);
    const stop = firstBlock(goal, setup);
    return {
      solids: [
        floor,
        ball([-2, 0.6, 0], 0.3, '#ffe066', 0.8),
        ...holes.flatMap((hole, i) => {
          const y = 0.6 + (hole + cards[i]) * 0.02;
          const x = -1 + i;
          return [
            block(
              [x, (y - 0.08) / 2, 0],
              [0.04, Math.max(0.01, y - 0.08), 0.8],
              '#b07a43',
            ),
            block(
              [x, (y + 0.08 + 1.4) / 2, 0],
              [0.04, Math.max(0.01, 1.4 - y - 0.08), 0.8],
              '#b07a43',
            ),
          ];
        }),
        block(
          [2, 0.7, 0],
          [0.05, 1.4, 1],
          tested && stop < 0 ? '#ffe066' : '#ffffff',
          { glow: tested && stop < 0 ? 0.4 : 0 },
        ),
        ...(tested
          ? [ray([-1.8, 0.6, 0], [stop < 0 ? 1.95 : -1 + stop - 0.03, 0.6, 0])]
          : []),
      ],
      focus: [0, 0.6, 0],
      distance: 4.2,
      sky: '#f2efe6',
    };
  }
  if (mode === 'puppet') {
    const distance = Number(setup.distance) / 100;
    const size = shadowSize(Number(goal.puppet), Number(setup.distance)) / 100;
    const material = String(setup.material);
    return {
      solids: [
        floor,
        ball([-2, 0.8, 0], 0.25, '#ffe066', 0.8),
        block(
          [-2 + distance * 0.95, 0.8, 0],
          [0.04, 0.4, 0.3],
          material === 'opaque' ? '#e8772e' : '#e0f7ff',
          {
            clear:
              material === 'clear' ? 0.85 : material === 'tracing' ? 0.5 : 0,
          },
        ),
        block([1.9, 1, 0], [0.05, 2, 1.6], '#ffffff'),
        block(
          [1.86, 0.8, 0],
          [0.02, Math.min(1.9, size), Math.min(1.5, size * 0.75)],
          '#141420',
          {
            clear:
              material === 'opaque' ? 0 : material === 'tracing' ? 0.6 : 0.95,
          },
        ),
      ],
      focus: [0, 0.8, 0],
      distance: 4.4,
      sky: '#2b2140',
    };
  }
  if (mode === 'rescue') {
    return {
      solids: [
        floor,
        ball([-2, 1.6, 0], 0.3, '#e8772e', 0.3),
        block([-1, 0.8, 0], [0.2, 1.6, 1.2], '#8a8f94'),
        block([0.6, 1, 0], [0.4, 2, 0.4], '#b07a43', { clear: 0.7 }),
        block([0.6, 1.8, 0], [0.45, 0.02, 0.35], '#bfe3f7', {
          metal: true,
          turn: [0, 0, -Number(setup.top)],
        }),
        block([0.6, 0.2, 0], [0.45, 0.02, 0.35], '#bfe3f7', {
          metal: true,
          turn: [0, 0, -Number(setup.bottom)],
        }),
        ball([1.6, 0.2, 0], 0.18, '#3a7bd5'),
        ...(tested
          ? [
              ray([-1.8, 1.8, 0], [0.6, 1.8, 0]),
              ...(Number(setup.top) === 45
                ? [ray([0.6, 1.8, 0], [0.6, 0.2, 0])]
                : []),
              ...(Number(setup.top) === 45 && Number(setup.bottom) === 45
                ? [ray([0.6, 0.2, 0], [1.5, 0.2, 0])]
                : []),
            ]
          : []),
      ],
      focus: [0, 0.9, 0],
      distance: 4.4,
      sky: '#f2efe6',
    };
  }
  if (mode === 'sources') {
    return {
      solids: [
        floor,
        ...items(goal.items).map((thing, i) =>
          ball(
            [-1.5 + i, 0.3, setup[thing] === 'emits' ? -0.5 : 0.5],
            0.4,
            thingColour[thing],
            EMITS.has(thing) ? 0.7 : 0,
          ),
        ),
      ],
      focus: [0, 0.3, 0],
      distance: 4,
      sky: dark,
    };
  }
  // Seeing, mirrors, surfaces, visibility and the lake share a simple bench.
  return {
    solids: [
      floor,
      ball([-1.6, 1.2, 0], 0.3, '#ffe066', 0.8),
      block(
        [0, 0.02, 0],
        [1.6, 0.04, 1],
        mode === 'surfaces' && setup.surface !== 'mirror'
          ? '#a14e2f'
          : '#bfe3f7',
        { metal: mode !== 'surfaces' || setup.surface === 'mirror' },
      ),
      ball([1.6, 1.2, 0], 0.2, '#3a7bd5'),
      ...(tested
        ? [
            ray([-1.45, 1.1, 0], [0, 0.05, 0]),
            ray([0, 0.05, 0], [1.5, 1.1, 0], '#b54708'),
          ]
        : []),
    ],
    focus: [0, 0.5, 0],
    distance: 4,
    sky: mode === 'lake' ? '#cfe8f3' : '#f2efe6',
  };
}
