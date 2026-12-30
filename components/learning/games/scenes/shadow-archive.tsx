import type { ReactNode } from 'react';
import {
  archiveData,
  captions,
  chosenExchange,
  type ArchiveData,
} from '@/lib/games/shadow-archive';
import type { Model3D, Solid } from '@/lib/three-d/model';
import { wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';

/* Silent-film palette: every clue reads in tone and shape alone. */
const film = '#efe6d2';
const dark = '#2b2520';
const mid = '#8a7d6b';
const pale = '#d8ccb4';
const glow = '#fff3c4';
const miss = '#e0663a';
const good = '#5fbf7f';

/* ---------- a small kit for drawing film frames, in a 160 × 110 box ---------- */

type Pose = {
  /** Arm angles in degrees: 0 points right, 90 points down, -90 points up. */
  readonly arms?: readonly [number, number];
  readonly seated?: boolean;
  readonly kneel?: boolean;
  readonly cap?: boolean;
  readonly bun?: boolean;
  readonly scale?: number;
};

function Person({
  x,
  y = 96,
  pose = {},
}: {
  x: number;
  y?: number;
  pose?: Pose;
}) {
  const s = pose.scale ?? 1;
  const [left, right] = pose.arms ?? [100, 80];
  const hip = pose.kneel ? y - 22 * s : pose.seated ? y - 26 * s : y - 30 * s;
  const shoulder = hip - 26 * s;
  const head = shoulder - 11 * s;
  const arm = (angle: number, side: number) => {
    const a = (angle * Math.PI) / 180;
    const sx = x + side * 7 * s;
    return `M${sx} ${shoulder + 3 * s} l${Math.cos(a) * 22 * s} ${Math.sin(a) * 22 * s}`;
  };
  return (
    <g>
      {pose.seated ? (
        <path
          d={`M${x - 6 * s} ${hip} h14 v${26 * s} M${x - 4 * s} ${hip} l-10 0 v${26 * s}`}
          stroke={dark}
          strokeWidth={4 * s}
          fill="none"
          strokeLinecap="round"
        />
      ) : pose.kneel ? (
        <path
          d={`M${x - 4 * s} ${hip} l-6 ${12 * s} l12 ${10 * s} M${x + 4 * s} ${hip} l4 ${22 * s}`}
          stroke={dark}
          strokeWidth={4 * s}
          fill="none"
          strokeLinecap="round"
        />
      ) : (
        <path
          d={`M${x - 4 * s} ${hip} L${x - 6 * s} ${y} M${x + 4 * s} ${hip} L${x + 6 * s} ${y}`}
          stroke={dark}
          strokeWidth={4 * s}
          strokeLinecap="round"
        />
      )}
      <rect
        x={x - 9 * s}
        y={shoulder}
        width={18 * s}
        height={hip - shoulder + 2}
        rx={6 * s}
        fill={mid}
        stroke={dark}
        strokeWidth="1.2"
      />
      <path
        d={`${arm(left, -1)} ${arm(right, 1)}`}
        stroke={dark}
        strokeWidth={3.4 * s}
        strokeLinecap="round"
        fill="none"
      />
      <circle
        cx={x}
        cy={head}
        r={8.5 * s}
        fill={pale}
        stroke={dark}
        strokeWidth="1.4"
      />
      {pose.bun && (
        <circle cx={x + 6 * s} cy={head - 6 * s} r={3.8 * s} fill={dark} />
      )}
      {pose.cap && (
        <path
          d={`M${x - 9 * s} ${head - 2 * s} a9 8 0 0 1 18 0 h4`}
          fill={dark}
        />
      )}
    </g>
  );
}
const Floor = () => (
  <line x1="0" y1="96" x2="160" y2="96" stroke={mid} strokeWidth="2" />
);
const Motion = ({ d }: { d: string }) => (
  <path
    d={d}
    fill="none"
    stroke={dark}
    strokeWidth="1.4"
    strokeDasharray="3 3"
  />
);
const Turn = ({ x, y, r = 10 }: { x: number; y: number; r?: number }) => (
  <g fill="none" stroke={dark} strokeWidth="1.5">
    <path
      d={`M${x + r} ${y} A${r} ${r} 0 1 1 ${x} ${y - r}`}
      strokeDasharray="3 2"
    />
    <path d={`M${x - 3} ${y - r - 3} l3 3 l-3 3`} />
  </g>
);
const Table = ({
  x = 30,
  w = 100,
  y = 72,
}: {
  x?: number;
  w?: number;
  y?: number;
}) => (
  <g>
    <rect x={x} y={y} width={w} height="6" fill={mid} stroke={dark} />
    <path
      d={`M${x + 6} ${y + 6} V96 M${x + w - 6} ${y + 6} V96`}
      stroke={dark}
      strokeWidth="2"
    />
  </g>
);
function Bird({
  x,
  y,
  s = 1,
  shadow,
}: {
  x: number;
  y: number;
  s?: number;
  shadow?: boolean;
}) {
  return (
    <path
      d={`M${x} ${y} l${-18 * s} ${-8 * s} l${8 * s} ${10 * s} l${-14 * s} ${8 * s} l${22 * s} ${-4 * s} l${16 * s} ${4 * s} l${-6 * s} ${-8 * s}z`}
      fill={shadow ? dark : '#ffffff'}
      stroke={dark}
      strokeWidth="1.2"
      opacity={shadow ? 0.85 : 1}
    />
  );
}
function Wheel({
  x,
  y,
  r = 12,
  coil = 0,
}: {
  x: number;
  y: number;
  r?: number;
  coil?: number;
}) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={pale} stroke={dark} strokeWidth="1.6" />
      {Array.from({ length: coil }, (_, i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r - 3 - i * 1.6}
          fill="none"
          stroke={dark}
          strokeWidth="1"
        />
      ))}
      <path
        d={`M${x - r} ${y} H${x + r} M${x} ${y - r} V${y + r}`}
        stroke={mid}
        strokeWidth="1"
      />
      <circle cx={x} cy={y} r="2" fill={dark} />
    </g>
  );
}
const Light = ({ d }: { d: string }) => (
  <path d={d} fill={glow} opacity="0.75" />
);

/** Every film frame in the archive, drawn from shapes. */
const SHOTS: Readonly<Record<string, ReactNode>> = {
  'shutters:0': (
    <g>
      <Floor />
      <Person x={80} pose={{ arms: [60, 120], bun: true }} />
      <Table />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={48 + i * 6}
          y={64 - i * 2}
          width="12"
          height="8"
          fill="#fff"
          stroke={dark}
          transform={`rotate(${-10 + i * 10} ${54 + i * 6} 68)`}
        />
      ))}
      <rect x="100" y="64" width="12" height="8" fill="#fff" stroke={dark} />
      <Motion d="M66 58 q14 -8 30 0" />
    </g>
  ),
  'shutters:1': (
    <g>
      <rect x="54" y="10" width="52" height="46" fill={dark} />
      <path
        d="M54 10 l-14 6 v34 l14 6z M106 10 l14 6 v34 l-14 6z"
        fill={mid}
        stroke={dark}
      />
      <Light d="M60 14 h40 l26 58 h-92z" />
      <Floor />
      <Person x={80} pose={{ arms: [-130, -50], bun: true }} />
      <Motion d="M44 30 l-8 -2 M116 30 l8 -2" />
      <Table x={34} w={92} />
    </g>
  ),
  'shutters:2': (
    <g>
      <Floor />
      <Person x={72} pose={{ arms: [100, 40], bun: true }} />
      <Table />
      <ellipse cx="98" cy="70" rx="14" ry="3" fill={pale} stroke={dark} />
      <circle
        cx="98"
        cy="64"
        r="6"
        fill="#fff"
        stroke={dark}
        strokeWidth="1.5"
      />
      <Turn x={98} y={64} r={11} />
    </g>
  ),
  'lamp:0': (
    <g>
      <Floor />
      <Person x={80} pose={{ arms: [-110, -70], bun: true }} />
      <circle cx="80" cy="10" r="12" fill={glow} opacity="0.8" />
      <path d="M74 18 h12 l-2 -10 h-8z" fill={pale} stroke={dark} />
      <path d="M80 8 q4 -6 0 -9 q-4 3 0 9z" fill="#fff" stroke={dark} />
    </g>
  ),
  'lamp:1': (
    <g>
      <Floor />
      <Person x={42} pose={{ arms: [20, 40], kneel: true, cap: true }} />
      <Person x={118} pose={{ arms: [140, 160], kneel: true, cap: true }} />
      <path
        d="M62 58 l10 -4 l10 4 l10 -4 v40 l-10 -2 l-10 2 l-10 -2z"
        fill={pale}
        stroke={dark}
      />
      <path d="M64 94 v2 M90 94 v2" stroke={dark} strokeWidth="3" />
    </g>
  ),
  'cloth:0': (
    <g>
      <Floor />
      <Person x={60} pose={{ arms: [0, -10], cap: true }} />
      <Person x={100} pose={{ arms: [190, 180], cap: true }} />
      <rect x="74" y="48" width="12" height="14" fill="#fff" stroke={dark} />
      <Motion d="M66 70 h10 M94 70 h-10" />
    </g>
  ),
  'cloth:1': (
    <g>
      <rect
        x="22"
        y="22"
        width="116"
        height="52"
        fill="none"
        stroke={mid}
        strokeWidth="3"
      />
      <rect x="26" y="26" width="108" height="44" fill="#fff" stroke={dark} />
      <line x1="80" y1="26" x2="80" y2="70" stroke={pale} strokeWidth="1.5" />
      <Floor />
      <Person x={14} pose={{ arms: [-40, -20], cap: true }} />
      <Person x={146} pose={{ arms: [200, 220], cap: true }} />
      <Motion d="M36 80 h-14 M124 80 h14" />
    </g>
  ),
  'cloth:2': (
    <g>
      <Floor />
      <Person x={50} pose={{ arms: [30, 40], cap: true }} />
      <Person x={104} pose={{ arms: [30, 40], cap: true }} />
      <path
        d="M64 62 h14 v18 M64 70 h14 M64 62 v30"
        stroke={dark}
        strokeWidth="2.4"
        fill="none"
      />
      <path
        d="M118 62 h14 v18 M118 70 h14 M118 62 v30"
        stroke={dark}
        strokeWidth="2.4"
        fill="none"
      />
      <Motion d="M20 50 h16 M20 56 h10" />
    </g>
  ),
  'cord:0': (
    <g>
      <Floor />
      <Person x={44} pose={{ arms: [10, 20], cap: true }} />
      <Person x={116} pose={{ arms: [170, 160], cap: true }} />
      <Bird x={82} y={50} s={0.9} />
      <path d="M64 56 q16 6 34 0" stroke={dark} strokeWidth="1.5" fill="none" />
      <circle cx="80" cy="58" r="2.5" fill={dark} />
    </g>
  ),
  'cord:1': (
    <g>
      <rect x="20" y="16" width="100" height="78" fill={mid} stroke={dark} />
      <rect x="34" y="28" width="60" height="44" fill="#fff" stroke={dark} />
      <path d="M40 40 h30 M40 50 h40 M40 60 h22" stroke={mid} />
      <ellipse cx="72" cy="80" rx="9" ry="6" fill={pale} stroke={dark} />
      <ellipse cx="46" cy="80" rx="9" ry="6" fill={pale} stroke={dark} />
      <path d="M72 76 l8 -20" stroke={dark} strokeWidth="2" />
      <rect x="128" y="20" width="26" height="70" fill="none" stroke={dark} />
      <path d="M131 52 h20" stroke={dark} />
      <path d="M134 46 l14 -8 M134 38 l14 8" stroke={dark} strokeWidth="1.8" />
      <circle cx="134" cy="38" r="2.5" fill="none" stroke={dark} />
      <circle cx="134" cy="46" r="2.5" fill="none" stroke={dark} />
    </g>
  ),
  'handprints:0': (
    <g>
      <path d="M0 20 Q80 34 160 18" stroke={dark} strokeWidth="1" fill="none" />
      <Bird x={98} y={30} s={1.1} />
      <Floor />
      <rect x="34" y="70" width="92" height="6" fill={mid} stroke={dark} />
      <Person x={58} pose={{ seated: true, arms: [70, 70], cap: true }} />
      <Person x={102} pose={{ seated: true, arms: [110, 110], cap: true }} />
    </g>
  ),
  'wheel:0': (
    <g>
      <Floor />
      <Table x={24} w={112} />
      <Person x={66} pose={{ arms: [60, 70], bun: true }} />
      <rect x="40" y="66" width="52" height="5" fill="#fff" stroke={dark} />
      <path d="M40 64 h52" stroke={dark} strokeWidth="1.5" />
      <Wheel x={112} y={58} />
    </g>
  ),
  'wheel:1': (
    <g>
      <Floor />
      <Table x={24} w={112} />
      <Person x={70} pose={{ arms: [40, 30], bun: true }} />
      <path d="M100 72 v-20 M92 72 h16" stroke={dark} strokeWidth="2.5" />
      <Wheel x={100} y={46} />
      <path
        d="M36 70 q10 -6 20 0 t20 0"
        stroke={dark}
        strokeWidth="1.4"
        fill="none"
      />
      <Motion d="M100 26 v10" />
    </g>
  ),
  'wheel:2': (
    <g>
      <Floor />
      <Table x={24} w={112} />
      <path d="M100 72 v-20 M92 72 h16" stroke={dark} strokeWidth="2.5" />
      <Wheel x={100} y={46} coil={3} />
      <Person x={66} pose={{ arms: [60, -10], bun: true }} />
      <Turn x={100} y={46} r={17} />
      <path
        d="M40 70 q30 -10 54 -20"
        stroke={dark}
        strokeWidth="1.3"
        fill="none"
      />
    </g>
  ),
  'curtain:0': (
    <g>
      <text x="4" y="10" fontSize="8" fontWeight="700" fill={dark}>
        09:34
      </text>
      <g transform="scale(0.5)">
        <Floor />
        <Wheel x={60} y={52} r={14} />
        <path d="M60 52 l20 10" stroke={dark} strokeWidth="2" />
        <Person x={100} pose={{ arms: [170, 160], bun: true }} />
        <Turn x={60} y={52} r={20} />
        <Person x={130} pose={{ arms: [90, 90], cap: true, scale: 0.8 }} />
        <Person x={150} pose={{ arms: [90, 90], cap: true, scale: 0.8 }} />
      </g>
      <line x1="0" y1="56" x2="160" y2="56" stroke={mid} />
      <text x="4" y="66" fontSize="8" fontWeight="700" fill={dark}>
        09:35
      </text>
      <g transform="translate(0 55) scale(0.5)">
        <Floor />
        <Wheel x={60} y={52} r={14} />
        <path d="M60 52 l20 10" stroke={dark} strokeWidth="2" />
        <Person x={122} pose={{ arms: [100, 80], bun: true }} />
      </g>
    </g>
  ),
  'curtain:1': (
    <g>
      <path d="M10 8 H150" stroke={dark} strokeWidth="3" />
      <path d="M12 10 q8 40 0 84 h44 q-6 -44 0 -84z" fill={mid} stroke={dark} />
      <path
        d="M148 10 q-8 40 0 84 h-44 q6 -44 0 -84z"
        fill={mid}
        stroke={dark}
      />
      <Floor />
      <Person x={44} pose={{ arms: [-150, -170], cap: true }} />
      <Person x={116} pose={{ arms: [-10, -30], cap: true }} />
      <Motion d="M66 50 h-14 M94 50 h14" />
    </g>
  ),
  'flight:0': (
    <g>
      <rect x="16" y="10" width="128" height="80" fill="#fff" stroke={dark} />
      <Light d="M16 10 h128 v80 h-128z" />
      <Bird x={92} y={44} s={1.4} shadow />
      <Motion d="M30 60 q30 -20 50 -14" />
      <Floor />
    </g>
  ),
  'flight:1': (
    <g>
      <path d="M8 8 H152" stroke={dark} strokeWidth="3" />
      <path d="M10 10 q4 30 18 40 q-10 20 -18 44z" fill={mid} stroke={dark} />
      <path d="M22 50 h10" stroke={dark} strokeWidth="2" />
      <Floor />
      <path d="M90 72 v-20 M82 72 h16" stroke={dark} strokeWidth="2.5" />
      <Wheel x={90} y={46} coil={2} />
      <path d="M90 46 l18 6" stroke={dark} strokeWidth="2.2" />
      <Person x={124} pose={{ arms: [170, 150], bun: true }} />
      <Turn x={90} y={46} r={19} />
    </g>
  ),
  'lake:0': (
    <g>
      <Floor />
      <Table x={28} w={104} />
      <Person x={50} pose={{ arms: [50, 30], cap: true }} />
      <Person x={110} pose={{ arms: [150, 130], cap: true }} />
      <path d="M62 66 h36 l-4 6 h-28z" fill={pale} stroke={dark} />
      <Motion d="M80 52 v8" />
    </g>
  ),
  'lake:1': (
    <g>
      <Floor />
      <Table x={28} w={104} />
      <Person x={110} pose={{ arms: [-150, 170], cap: true }} />
      <path d="M78 32 h14 l-4 14 h-10z" fill={pale} stroke={dark} />
      <path
        d="M78 44 q-6 6 -4 22"
        stroke={dark}
        strokeWidth="1.5"
        strokeDasharray="2 2"
        fill="none"
      />
      <path d="M62 66 h36 l-4 6 h-28z" fill={pale} stroke={dark} />
      <Person x={48} pose={{ arms: [90, 90], cap: true }} />
    </g>
  ),
  'lake:2': (
    <g>
      <Floor />
      <Table x={28} w={104} />
      <path d="M62 66 h36 l-4 6 h-28z" fill={pale} stroke={dark} />
      {[6, 11, 16].map((r) => (
        <ellipse
          key={r}
          cx="80"
          cy="68"
          rx={r}
          ry={r / 5}
          fill="none"
          stroke={dark}
          strokeWidth="0.8"
        />
      ))}
      <Person x={50} pose={{ arms: [40, 20], cap: true }} />
      <Person x={110} pose={{ arms: [140, 160], cap: true }} />
    </g>
  ),
  'rain:0': (
    <g>
      <Floor />
      <Person x={80} pose={{ arms: [-120, -60], bun: true }} />
      <path
        d="M58 26 q22 -10 44 0 l-4 14 q-18 -8 -36 0z"
        fill="#fff"
        stroke={dark}
      />
      {[
        [52, 50],
        [66, 58],
        [96, 52],
        [108, 62],
        [84, 66],
      ].map(([x, y]) => (
        <path
          key={`${x}`}
          d={`M${x} ${y} l2 4`}
          stroke={dark}
          strokeWidth="1.6"
        />
      ))}
      <Motion d="M54 18 q-6 6 0 12 M106 18 q6 6 0 12" />
    </g>
  ),
  'rain:1': (
    <g>
      <Floor />
      <Person x={46} pose={{ arms: [100, 80], cap: true }} />
      <Person x={114} pose={{ arms: [100, 80], cap: true }} />
      <path d="M72 96 v-30 q8 -6 16 0 v30z" fill={pale} stroke={dark} />
      <rect x="70" y="60" width="20" height="6" fill={dark} />
      <path
        d="M70 63 h20"
        stroke="#fff"
        strokeWidth="1"
        strokeDasharray="2 2"
      />
    </g>
  ),
  'mirror:0': (
    <g>
      <rect x="108" y="10" width="46" height="60" fill="#fff" stroke={mid} />
      <ellipse
        cx="132"
        cy="30"
        rx="10"
        ry="6"
        fill={glow}
        stroke={dark}
        strokeDasharray="2 2"
      />
      <Motion d="M120 48 q10 -16 12 -20" />
      <Floor />
      <Person x={36} pose={{ arms: [-10, 0], cap: true }} />
      <Person x={88} pose={{ arms: [200, 190], cap: true }} />
      <path d="M50 64 l22 -14" stroke={dark} strokeWidth="5" />
      <path d="M50 64 l22 -14" stroke="#fff" strokeWidth="2" />
    </g>
  ),
  'fan:0': (
    <g>
      <Floor />
      <rect x="14" y="78" width="56" height="5" fill={mid} stroke={dark} />
      <path d="M24 76 l30 -4 l-2 4z" fill="#fff" stroke={dark} />
      <Person x={110} pose={{ arms: [-110, -80], bun: true }} />
      <path d="M100 30 l24 -22" stroke={dark} strokeWidth="2.4" />
      {[
        [112, 14],
        [124, 6],
        [104, 22],
        [128, 18],
      ].map(([x, y], i) => (
        <ellipse
          key={i}
          cx={x}
          cy={y}
          rx="6"
          ry="3"
          fill={pale}
          stroke={dark}
          transform={`rotate(${i * 40} ${x} ${y})`}
        />
      ))}
      <Motion d="M136 8 q6 6 0 12 M94 12 q-6 6 0 12" />
    </g>
  ),
};

function Shot({
  id,
  x,
  y,
  w,
  h,
  mark,
}: {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  mark?: string;
}) {
  return (
    <g>
      <rect
        x={x - 2}
        y={y - 2}
        width={w + 4}
        height={h + 4}
        rx="4"
        fill={dark}
      />
      <svg
        x={x}
        y={y}
        width={w}
        height={h}
        viewBox="0 0 160 110"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect width="160" height="110" fill={film} />
        {SHOTS[id]}
        <rect
          width="160"
          height="110"
          fill="none"
          stroke={dark}
          strokeWidth="6"
          opacity="0.25"
        />
      </svg>
      {mark && (
        <Tab
          x={x + w - 22}
          y={y + 10}
          text={mark}
          fill="rgba(43,37,32,0.85)"
          color={glow}
          size={8}
          padding={3}
        />
      )}
    </g>
  );
}

function Room({ id, children }: { id: string; children: ReactNode }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-room`} cx="0.5" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#3a3f52" />
          <stop offset="1" stopColor="#14161f" />
        </radialGradient>
        <linearGradient id={`${id}-desk`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b4a2e" />
          <stop offset="1" stopColor="#402a18" />
        </linearGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-room)`} />
      <rect y="238" width="480" height="22" fill={`url(#${id}-desk)`} />
      {children}
    </>
  );
}

/** One phrase on the caption roller, highlighted where the roller stopped. */
function Phrase({
  x,
  y,
  text,
  state,
}: {
  x: number;
  y: number;
  text: string;
  state: 'plain' | 'stop' | 'ok';
}) {
  const width = Math.max(26, text.length * 6.3 + 14);
  const fill =
    state === 'stop' ? '#5a2a1c' : state === 'ok' ? '#1f4a33' : '#2f3445';
  const stroke = state === 'stop' ? miss : state === 'ok' ? good : '#5a6075';
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height="22"
        rx="6"
        fill={fill}
        stroke={stroke}
        strokeWidth={state === 'plain' ? 1 : 2}
      />
      <text
        x={x + width / 2}
        y={y + 15}
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill={state === 'plain' ? '#f4efe3' : '#ffffff'}
      >
        {text}
      </text>
    </g>
  );
}
const phraseWidth = (text: string) => Math.max(26, text.length * 6.3 + 14);

/** Lays phrases out in rows inside a box, wrapping when a row is full. */
function Roller({
  x,
  y,
  width,
  phrases,
}: {
  x: number;
  y: number;
  width: number;
  phrases: readonly { text: string; state: 'plain' | 'stop' | 'ok' }[];
}) {
  let cx = x;
  let cy = y;
  return (
    <g>
      {phrases.map((phrase, i) => {
        const w = phraseWidth(phrase.text);
        if (cx + w > x + width && cx > x) {
          cx = x;
          cy += 28;
        }
        const node = (
          <Phrase
            key={`${i}-${phrase.text}`}
            x={cx}
            y={cy}
            text={phrase.text}
            state={phrase.state}
          />
        );
        cx += w + 5;
        return node;
      })}
    </g>
  );
}

type Part =
  'time' | 'helper' | 'not' | 'verb' | 'order' | 'answer' | 'ending' | null;

function FocusScene({
  data,
  props,
}: {
  data: Extract<ArchiveData, { mode: 'focus' }>;
  props: SceneProps;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const chosen = Math.max(
    0,
    data.frames.findIndex((frame) => frame.time === setup.time),
  );
  const stop: Part = !tested
    ? null
    : setup.time !== data.target
      ? 'time'
      : setup.helper !== (data.plural ? 'were' : 'was')
        ? 'helper'
        : 'verb';
  const verb =
    setup.form === 'past'
      ? data.verb.past
      : setup.form === 'ing'
        ? data.verb.ing
        : data.verb.base;
  const state = (part: Part) =>
    (solved ? 'ok' : stop === part ? 'stop' : 'plain') as
      'plain' | 'stop' | 'ok';
  return (
    <g>
      {/* Film strip of three moments; tap one to scrub to it. */}
      <rect x="40" y="8" width="400" height="74" rx="6" fill="#0d0e14" />
      {Array.from({ length: 22 }, (_, i) => (
        <g key={i}>
          <rect
            x={46 + i * 18}
            y="11"
            width="8"
            height="5"
            rx="1"
            fill="#3a3f52"
          />
          <rect
            x={46 + i * 18}
            y="74"
            width="8"
            height="5"
            rx="1"
            fill="#3a3f52"
          />
        </g>
      ))}
      {data.frames.map((frame, i) => {
        const x = 62 + i * 126;
        const selected = i === chosen;
        return (
          <g
            key={frame.time}
            className={solved ? undefined : 'ls-game-touch'}
            onClick={solved ? undefined : () => onSet('time', frame.time)}
          >
            <Shot id={`${data.reel}:${i}`} x={x} y={20} w={92} h={52} />
            {selected && (
              <rect
                x={x - 4}
                y={16}
                width="100"
                height="60"
                rx="5"
                fill="none"
                stroke={stop === 'time' ? miss : '#f4b740'}
                strokeWidth="3"
              />
            )}
            <Tab
              x={x + 46}
              y={86}
              text={frame.time}
              fill={selected ? '#f4b740' : '#3a3f52'}
              color={selected ? dark : '#e8e4da'}
              size={10}
            />
          </g>
        );
      })}
      {/* The evidence projector shows the chosen moment large. */}
      <g>
        <path d="M232 238 L32 104 L232 104z" fill={glow} opacity="0.05" />
        <Shot
          id={`${data.reel}:${chosen}`}
          x={24}
          y={100}
          w={204}
          h={128}
          mark="yesterday"
        />
        {supported && (
          <rect
            x={20}
            y={96}
            width={212}
            height={136}
            rx="6"
            fill="none"
            stroke="#f4b740"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
        )}
      </g>
      <g transform="translate(244 100)">
        <rect width="224" height="128" rx="8" fill="#1d2130" stroke="#3a3f52" />
        <text x="12" y="20" fontSize="11" fontWeight="800" fill="#f4b740">
          Caption projector
        </text>
        <Roller
          x={12}
          y={32}
          width={200}
          phrases={[
            { text: data.subject, state: 'plain' },
            { text: String(setup.helper), state: state('helper') },
            { text: `${verb} ${data.object}`, state: state('verb') },
            { text: `at ${String(setup.time)}.`, state: state('time') },
          ]}
        />
        <text x="12" y="118" fontSize="9" fill="#9aa1b5">
          {solved
            ? 'Frame restored and locked in the film tin.'
            : tested
              ? 'The roller stopped at the highlighted phrase.'
              : 'Press Restore the frame to project it.'}
        </text>
      </g>
    </g>
  );
}

function VerifyScene({
  data,
  props,
}: {
  data: Extract<ArchiveData, { mode: 'verify' }>;
  props: SceneProps;
}) {
  const { setup, outcome, supported } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  let stopped = false;
  const states = data.strips.map((strip, i) => {
    const helperOk =
      setup[`s${i + 1}Helper`] === (strip.plural ? 'were' : 'was');
    const positive = setup[`s${i + 1}Not`] === 'keep';
    const truthOk = positive === strip.happening;
    let stop: Part = null;
    if (tested && !stopped) {
      if (!helperOk) stop = 'helper';
      else if (!truthOk) stop = 'not';
      if (stop) stopped = true;
    }
    return { stop, positive };
  });
  return (
    <g>
      <Tab
        x={240}
        y={14}
        text={`Both cameras at ${data.time}`}
        fill="#f4b740"
        color={dark}
        size={11}
      />
      {data.strips.map((strip, i) => {
        const x = 14 + i * 230;
        const st = states[i];
        const state = (part: Part) =>
          (solved ? 'ok' : st.stop === part ? 'stop' : 'plain') as
            'plain' | 'stop' | 'ok';
        return (
          <g key={strip.subject}>
            <Shot
              id={`${data.reel}:${i}`}
              x={x + 6}
              y={28}
              w={210}
              h={128}
              mark={`camera ${i + 1}`}
            />
            {supported && (
              <rect
                x={x + 2}
                y={24}
                width={218}
                height={136}
                rx="6"
                fill="none"
                stroke="#f4b740"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
            )}
            <rect
              x={x}
              y={166}
              width={222}
              height={66}
              rx="8"
              fill="#1d2130"
              stroke="#3a3f52"
            />
            <Roller
              x={x + 8}
              y={174}
              width={206}
              phrases={[
                { text: strip.subject, state: 'plain' },
                {
                  text: String(setup[`s${i + 1}Helper`]),
                  state: state('helper'),
                },
                ...(st.positive ? [] : [{ text: 'not', state: state('not') }]),
                {
                  text: `${strip.action}.`,
                  state: st.positive ? state('not') : 'plain',
                },
              ]}
            />
            {!st.positive && (
              <g transform={`translate(${x + 204} 222)`}>
                <circle r="7" fill="none" stroke="#f4efe3" strokeWidth="1.5" />
                <path d="M-5 -5 L5 5" stroke="#f4efe3" strokeWidth="1.5" />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}

function AskScene({
  data,
  props,
}: {
  data: Extract<ArchiveData, { mode: 'ask' }>;
  props: SceneProps;
}) {
  const { setup, outcome, supported } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const exchange = chosenExchange(data, setup);
  const helper = data.plural ? 'were' : 'was';
  const answer = exchange.happening ? 'yes' : 'no';
  const ending = (a: unknown) => (a === 'yes' ? helper : `${helper}n’t`);
  let stop: Part = null;
  if (tested) {
    if (setup.order !== 'before') stop = 'order';
    else if (setup.helper !== helper) stop = 'helper';
    else if (setup.form !== 'ing') stop = 'verb';
    else if (exchange !== data.exchanges[0])
      stop = setup.ending !== ending(setup.answer) ? 'ending' : 'verb';
    else if (setup.answer !== answer) stop = 'answer';
    else stop = 'ending';
  }
  const [question, reply] = captions(data, setup);
  const state = (part: Part) =>
    (solved ? 'ok' : stop === part ? 'stop' : 'plain') as
      'plain' | 'stop' | 'ok';
  const verb =
    setup.form === 'past'
      ? exchange.verb.past
      : setup.form === 'ing'
        ? exchange.verb.ing
        : exchange.verb.base;
  const subject =
    setup.order === 'before'
      ? data.subject
      : data.subject.charAt(0).toUpperCase() + data.subject.slice(1);
  const helperWord =
    setup.order === 'before'
      ? String(setup.helper).replace(/^./, (c) => c.toUpperCase())
      : String(setup.helper);
  const questionPhrases =
    setup.order === 'before'
      ? [
          {
            text: helperWord,
            state:
              stop === 'order' || stop === 'helper' ? state(stop) : state(null),
          },
          { text: subject, state: 'plain' as const },
        ]
      : [
          { text: subject, state: state('order') },
          { text: helperWord, state: state('helper') },
        ];
  return (
    <g>
      <Shot
        id={`${data.reel}:0`}
        x={18}
        y={22}
        w={214}
        h={136}
        mark={data.time}
      />
      {data.reel === 'flight' && (
        <Shot id="flight:1" x={18} y={166} w={104} h={66} mark="camera 2" />
      )}
      {data.reel === 'flight' && (
        <Shot id="flight:0" x={128} y={166} w={104} h={66} mark="camera 1" />
      )}
      {supported && (
        <rect
          x={14}
          y={18}
          width={222}
          height={144}
          rx="6"
          fill="none"
          stroke="#f4b740"
          strokeWidth="2"
          strokeDasharray="5 4"
        />
      )}
      <g transform="translate(244 22)">
        <rect width="224" height="210" rx="8" fill="#1d2130" stroke="#3a3f52" />
        <text x="12" y="20" fontSize="11" fontWeight="800" fill="#f4b740">
          Interview desk
        </text>
        <text x="12" y="40" fontSize="9" fill="#9aa1b5">
          Question
        </text>
        <Roller
          x={12}
          y={46}
          width={200}
          phrases={[
            ...questionPhrases,
            { text: `${verb} ${exchange.object}?`, state: state('verb') },
          ]}
        />
        <text x="12" y="120" fontSize="9" fill="#9aa1b5">
          {data.subject.includes('twins') ? 'The twins reply' : 'Mira replies'}
        </text>
        <Roller
          x={12}
          y={126}
          width={200}
          phrases={[
            {
              text: `${setup.answer === 'yes' ? 'Yes' : 'No'},`,
              state: state('answer'),
            },
            { text: data.pronoun, state: 'plain' },
            { text: `${String(setup.ending)}.`, state: state('ending') },
          ]}
        />
        <text x="12" y="196" fontSize="9" fill="#9aa1b5">
          {solved
            ? `“${question}” “${reply}”`
            : tested
              ? 'The roller stopped at the highlighted phrase.'
              : 'Press Restore the frame to test it.'}
        </text>
      </g>
    </g>
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('archive');
  const data = archiveData(props.level);
  return (
    <Room id={id}>
      {data.mode === 'focus' && <FocusScene data={data} props={props} />}
      {data.mode === 'verify' && <VerifyScene data={data} props={props} />}
      {data.mode === 'ask' && <AskScene data={data} props={props} />}
    </Room>
  );
}

/* ---------- 3D: the editing desk with its two projectors ---------- */

export function model({ level, outcome }: ModelProps): Model3D {
  const data = archiveData(level);
  const solved = outcome === 'solved';
  const screens = data.mode === 'verify' ? 2 : 1;
  const solids: Solid[] = [
    box3([0, -0.1, 0.4], [3.6, 0.12, 1.4], '#5a3a22'),
    box3([0, 0.9, -1.0], [3.4, 1.9, 0.05], '#262a38'),
  ];
  for (let i = 0; i < screens; i += 1) {
    const x = screens === 2 ? (i ? 0.85 : -0.85) : -0.4;
    solids.push(box3([x, 1.0, -0.96], [1.5, 0.95, 0.03], film, { glow: 0.35 }));
    solids.push(
      box3([x, 0.08, 0.5], [0.34, 0.22, 0.42], '#2d2d33', { metal: true }),
      disc3([x - 0.08, 0.3, 0.5], 0.22, 0.04, '#3b3b44', { turn: [0, 90] }),
      disc3([x + 0.1, 0.3, 0.5], 0.22, 0.04, '#3b3b44', { turn: [0, 90] }),
      {
        shape: 'cylinder',
        at: [x, 0.1, 0.24],
        size: [0.09, 0.14, 0.09],
        color: glow,
        turn: [0, 90],
        glow: 0.8,
      },
    );
  }
  if (data.mode !== 'verify')
    solids.push(
      box3([1.05, 0.35, 0.3], [0.9, 0.6, 0.05], '#1d2130', {
        turn: [-15, -10],
      }),
    );
  // A paper bird hangs over the desk; it lights up once a frame is restored.
  solids.push(
    box3([0.2, 1.7, 0.2], [0.34, 0.02, 0.14], '#ffffff', {
      turn: [20, 0, 8],
      glow: solved ? 0.6 : 0,
    }),
    {
      shape: 'cylinder',
      at: [0.2, 2.0, 0.2],
      size: [0.006, 0.6, 0.006],
      color: dark,
    },
    ball3([1.3, 0.12, 0.6], 0.16, '#8a7d6b'),
  );
  return { solids, focus: [0, 0.6, 0], distance: 4.2, sky: '#1b1f2a' };
}
