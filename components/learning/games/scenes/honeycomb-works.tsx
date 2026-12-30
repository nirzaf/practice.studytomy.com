import { honeyLabels } from '@/lib/games/honeycomb-works';
import type { Model3D, Solid } from '@/lib/three-d/model';
import {
  Label,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

const amber = '#f2b01e';
const deep = '#b54708';
const cream = '#fff7e0';

function hexPoints(cx: number, cy: number, r: number) {
  return list(6)
    .map((i) => {
      const angle = (Math.PI / 3) * i + Math.PI / 6;
      return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
    })
    .join(' ');
}

/** One honey frame: a wooden border holding b hexagonal cells. */
function Frame({
  x,
  y,
  cells,
  w,
  h,
}: {
  x: number;
  y: number;
  cells: number;
  w: number;
  h: number;
}) {
  const cols = Math.ceil(Math.sqrt(Math.max(cells, 1)));
  const rows = Math.ceil(Math.max(cells, 1) / cols);
  const r = Math.max(4, Math.min(w / (cols * 2.1), h / (rows * 2.1)));
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill="#8a5a2b" />
      <rect
        x={x + 4}
        y={y + 4}
        width={w - 8}
        height={h - 8}
        rx="4"
        fill={cream}
      />
      {list(Math.min(cells, 12)).map((i) => {
        const cx = x + ((i % cols) + 0.5) * (w / cols);
        const cy = y + (Math.floor(i / cols) + 0.5) * (h / rows);
        return (
          <polygon
            key={i}
            points={hexPoints(cx, cy, r)}
            fill={amber}
            stroke={deep}
            strokeWidth="1.5"
          />
        );
      })}
    </g>
  );
}

function Jar({ x, y, dots }: { x: number; y: number; dots: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-16" y="-34" width="32" height="10" rx="3" fill={deep} />
      <path
        d="M-13-24h26v34a10 10 0 0 1-10 10h-6a10 10 0 0 1-10-10z"
        fill="#ffe9a8"
        stroke={deep}
        strokeWidth="2.5"
      />
      {list(Math.min(dots, 12)).map((i) => (
        <circle
          key={i}
          cx={-8 + (i % 3) * 8}
          cy={12 - Math.floor(i / 3) * 9}
          r="3.2"
          fill={amber}
          stroke={deep}
          strokeWidth="0.8"
        />
      ))}
    </g>
  );
}

function Bowl({ x, y, dots }: { x: number; y: number; dots: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-24-8h48a24 18 0 0 1-48 0z"
        fill="#c94f30"
        stroke="#7c2d12"
        strokeWidth="2.5"
      />
      <rect
        x="-26"
        y="-14"
        width="52"
        height="7"
        rx="3"
        fill="#e8e3d5"
        stroke="#7c2d12"
        strokeWidth="1.5"
      />
      {list(Math.min(dots, 12)).map((i) => (
        <circle
          key={i}
          cx={-15 + (i % 5) * 7.5}
          cy={-18 - Math.floor(i / 5) * 7}
          r="3"
          fill={amber}
          stroke={deep}
          strokeWidth="0.8"
        />
      ))}
    </g>
  );
}

function Bee({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="-4" cy="-12" rx="12" ry="7" fill="#cfe8f5" opacity="0.85" />
      <ellipse cx="10" cy="-12" rx="10" ry="6" fill="#cfe8f5" opacity="0.85" />
      <ellipse rx="18" ry="13" fill={amber} stroke={ink} strokeWidth="2" />
      <path d="M-6-12v24M4-13v26" stroke={ink} strokeWidth="5" />
      <circle cx="14" cy="-3" r="2.5" fill={ink} />
      <Label x={0} y={32} size={15}>
        Mira&apos;s bee
      </Label>
    </g>
  );
}

function GroupGrid({
  groups,
  per,
  kind,
}: {
  groups: number;
  per: number;
  kind: 'frames' | 'jars' | 'bowls';
}) {
  const shown = Math.min(Math.max(groups, 0), 12);
  const cols = shown <= 4 ? Math.max(shown, 1) : shown <= 8 ? 4 : 6;
  const rows = Math.ceil(Math.max(shown, 1) / cols);
  const cellW = 380 / cols;
  const cellH = 150 / rows;
  return (
    <>
      {list(shown).map((i) => {
        const x = 50 + (i % cols) * cellW;
        const y = 58 + Math.floor(i / cols) * cellH;
        if (kind === 'frames')
          return (
            <Frame
              key={i}
              x={x + 4}
              y={y}
              cells={per}
              w={cellW - 8}
              h={cellH - 10}
            />
          );
        if (kind === 'jars')
          return (
            <Jar key={i} x={x + cellW / 2} y={y + cellH / 2 + 8} dots={per} />
          );
        return (
          <Bowl key={i} x={x + cellW / 2} y={y + cellH / 2 + 12} dots={per} />
        );
      })}
      {shown === 0 && (
        <Label x={240} y={140} size={17}>
          Nothing here yet
        </Label>
      )}
    </>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.mode === 'design-frames') {
    return (
      <>
        <rect width="480" height="260" fill={cream} />
        <Label x={125} y={32} size={17}>
          {`Set A: ${setup.framesA} frames of ${setup.perA}`}
        </Label>
        <Label x={355} y={32} size={17}>
          {`Set B: ${setup.framesB} frames of ${setup.perB}`}
        </Label>
        <g transform="translate(-20 26) scale(0.58)">
          <GroupGrid
            groups={Number(setup.framesA)}
            per={Number(setup.perA)}
            kind="frames"
          />
        </g>
        <g transform="translate(220 26) scale(0.58)">
          <GroupGrid
            groups={Number(setup.framesB)}
            per={Number(setup.perB)}
            kind="frames"
          />
        </g>
        <path
          d="M240 48v168"
          stroke={deep}
          strokeWidth="3"
          strokeDasharray="8 7"
        />
        <Label x={240} y={242} size={16}>
          {tested
            ? 'Each set should make 24 cells'
            : 'Design two ways to make 24'}
        </Label>
      </>
    );
  }
  const a = Number(setup.a);
  const b = Number(setup.b);
  const [aLabel, bLabel] = honeyLabels(level);
  const kind =
    level.mode === 'frames'
      ? 'frames'
      : level.mode === 'jars'
        ? 'jars'
        : 'bowls';
  return (
    <>
      <rect width="480" height="260" fill={cream} />
      <circle cx="442" cy="32" r="19" fill="#ffc933" />
      <rect
        x="34"
        y="46"
        width="412"
        height="168"
        rx="12"
        fill="#ffedb8"
        stroke={deep}
        strokeWidth="3"
      />
      <GroupGrid groups={a} per={b} kind={kind} />
      <Label x={220} y={32} size={17}>
        {`${a} × ${b} — ${aLabel.toLowerCase()}, ${b} in each`}
      </Label>
      <Bee x={442} y={196} />
      <Label x={220} y={242} size={16}>
        {tested
          ? `Your total is ${setup.total} (${bLabel.toLowerCase()}: ${b})`
          : `Needed total: ${level.goal.total}`}
      </Label>
    </>
  );
}

export function model({ level, setup }: ModelProps): Model3D {
  const solids: Solid[] = [];
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    extra: Partial<Solid> = {},
  ) =>
    solids.push({
      shape: 'box',
      at: [x, y, z],
      size: [w, h, d],
      color,
      ...extra,
    });
  const cell = (x: number, y: number, z: number, r: number, color: string) =>
    solids.push({
      shape: 'cylinder',
      at: [x, y, z],
      size: [r * 2, 0.09, r * 2],
      color,
      sides: 6,
      turn: [0, 90],
    });

  box(0, -0.06, 0, 4.8, 0.12, 3.2, '#a8c686');
  box(0, 0.05, 0.55, 3.9, 0.1, 1.7, '#8a5a2b');

  const sets: readonly (readonly [number, number, number])[] =
    level.mode === 'design-frames'
      ? [
          [Number(setup.framesA), Number(setup.perA), -1.05],
          [Number(setup.framesB), Number(setup.perB), 1.05],
        ]
      : [[Number(setup.a) || 0, Number(setup.b) || 0, 0]];

  for (const [groupsRaw, perRaw, centreX] of sets) {
    const groups = Math.min(Math.max(Math.round(groupsRaw) || 0, 0), 12);
    const per = Math.min(Math.max(Math.round(perRaw) || 0, 0), 12);
    const cols = groups <= 4 ? Math.max(groups, 1) : groups <= 8 ? 4 : 6;
    const width = level.mode === 'design-frames' ? 1.9 : 3.7;
    const cellW = width / cols;
    let drawn = 0;
    for (let i = 0; i < groups && drawn < 72; i++) {
      const fx = centreX - width / 2 + ((i % cols) + 0.5) * cellW;
      const fz = 0.55 + (Math.floor(i / cols) - 0.5) * 0.62;
      box(fx, 0.16, fz, cellW - 0.06, 0.12, 0.56, '#6b4423');
      const innerCols = Math.ceil(Math.sqrt(Math.max(per, 1)));
      for (let j = 0; j < per && drawn < 72; j++, drawn++) {
        const cx =
          fx +
          ((j % innerCols) - (innerCols - 1) / 2) * (cellW / (innerCols + 0.6));
        const cz = fz + (Math.floor(j / innerCols) - 0.5) * 0.2;
        cell(cx, 0.27, cz, Math.min(0.09, cellW / (innerCols * 2.6)), amber);
      }
    }
  }
  // Hive stack and a bee at the back.
  for (let i = 0; i < 3; i++)
    box(
      -2.05,
      0.22 + i * 0.34,
      -0.95,
      0.72,
      0.32,
      0.62,
      i % 2 ? '#e8b64c' : '#d99a2b',
    );
  box(-2.05, 1.32, -0.95, 0.84, 0.12, 0.72, '#8a5a2b');
  solids.push({
    shape: 'capsule',
    at: [2.0, 1.15, -0.8],
    size: [0.42, 0.34, 0.3],
    color: amber,
    turn: [0, 0, 90],
  });
  solids.push({
    shape: 'sphere',
    at: [2.0, 1.38, -0.8],
    size: [0.4, 0.1, 0.28],
    color: '#cfe8f5',
    clear: 0.35,
  });
  return {
    solids: solids.slice(0, 200),
    focus: [0, 0.35, 0],
    distance: 5.6,
    sky: '#bfe3f2',
    horizon: '#fff3cf',
    lighting: 'day',
  };
}
