import type { Model3D, Solid } from '@/lib/three-d/model';
import {
  AMOUNTS,
  DIRECTIONS,
  FACING,
  FOLDS,
  SHAPES,
} from '@/lib/games/angle-architects';
import {
  Arrow,
  Label,
  ink,
  list,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

const clamp = (value: unknown, min: number, max: number) =>
  Math.max(min, Math.min(max, Number(value) || 0));

/** Mira the meerkat architect, set-square hat and all. */
function Mira({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M14 34q22 10 18 30"
        stroke="#8a623d"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse
        cx="0"
        cy="26"
        rx="17"
        ry="24"
        fill="#c9a06b"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="32" rx="10" ry="16" fill="#f3e2c2" />
      <circle
        cx="0"
        cy="-4"
        r="16"
        fill="#c9a06b"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="-14"
        cy="-14"
        r="6"
        fill="#8a623d"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="14"
        cy="-14"
        r="6"
        fill="#8a623d"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="2" rx="8" ry="6" fill="#f3e2c2" />
      <circle cx="0" cy="-1" r="3" fill={ink} />
      <circle cx="-6" cy="-8" r="2.6" fill={ink} />
      <circle cx="6" cy="-8" r="2.6" fill={ink} />
      <path
        d="M-16 -18 L16 -18 L-16 -38 Z"
        fill="#f2b01e"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-9 -21 L4 -21 L-9 -32 Z"
        fill="#fff8ec"
        stroke={ink}
        strokeWidth="1.5"
      />
      <Label x={0} y={70} size={15}>
        Mira
      </Label>
    </g>
  );
}

function polygonPoints(shape: string, cx: number, cy: number, r: number) {
  const sides =
    shape === 'square' || shape === 'rectangle' || shape === 'parallelogram'
      ? 4
      : shape.includes('triangle')
        ? 3
        : shape.includes('pentagon')
          ? 5
          : 6;
  if (shape === 'rectangle')
    return `${cx - r},${cy - r * 0.62} ${cx + r},${cy - r * 0.62} ${cx + r},${cy + r * 0.62} ${cx - r},${cy + r * 0.62}`;
  if (shape === 'parallelogram')
    return `${cx - r * 0.7},${cy - r * 0.62} ${cx + r},${cy - r * 0.62} ${cx + r * 0.7},${cy + r * 0.62} ${cx - r},${cy + r * 0.62}`;
  return list(sides)
    .map((i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / sides;
      const squash = shape === 'isosceles-triangle' ? 0.78 : 1;
      return `${(cx + r * squash * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
    })
    .join(' ');
}

function FlatShape({
  shape,
  cx,
  cy,
  r,
  fill,
}: {
  shape: string;
  cx: number;
  cy: number;
  r: number;
  fill: string;
}) {
  return (
    <polygon
      points={polygonPoints(shape, cx, cy, r)}
      fill={fill}
      stroke={ink}
      strokeWidth="3"
      strokeLinejoin="round"
    />
  );
}

function SolidShape({
  shape,
  cx,
  cy,
}: {
  shape: string;
  cx: number;
  cy: number;
}) {
  if (shape === 'triangular-prism')
    return (
      <g stroke={ink} strokeWidth="3" strokeLinejoin="round">
        <polygon
          points={`${cx - 70},${cy + 42} ${cx},${cy - 52} ${cx + 70},${cy + 42}`}
          fill="#f2b01e"
        />
        <polygon
          points={`${cx},${cy - 52} ${cx + 42},${cy - 30} ${cx + 112},${cy + 62} ${cx + 70},${cy + 42}`}
          fill="#e08a3c"
        />
        <polygon
          points={`${cx - 70},${cy + 42} ${cx + 70},${cy + 42} ${cx + 112},${cy + 62} ${cx - 28},${cy + 62}`}
          fill="#c96a2b"
        />
      </g>
    );
  if (shape === 'square-pyramid')
    return (
      <g stroke={ink} strokeWidth="3" strokeLinejoin="round">
        <polygon
          points={`${cx - 78},${cy + 48} ${cx},${cy - 58} ${cx + 20},${cy + 48}`}
          fill="#7fb5b5"
        />
        <polygon
          points={`${cx + 20},${cy + 48} ${cx},${cy - 58} ${cx + 86},${cy + 34}`}
          fill="#4f8f8f"
        />
        <polygon
          points={`${cx - 78},${cy + 48} ${cx + 20},${cy + 48} ${cx + 86},${cy + 34} ${cx - 24},${cy + 66}`}
          fill="#356b6b"
        />
      </g>
    );
  const wide = shape === 'cuboid' ? 92 : 62;
  return (
    <g stroke={ink} strokeWidth="3" strokeLinejoin="round">
      <rect
        x={cx - wide}
        y={cy - 38}
        width={wide * 2}
        height="84"
        fill="#e88ca0"
      />
      <polygon
        points={`${cx - wide},${cy - 38} ${cx - wide + 34},${cy - 66} ${cx + wide + 34},${cy - 66} ${cx + wide},${cy - 38}`}
        fill="#f4b8c6"
      />
      <polygon
        points={`${cx + wide},${cy - 38} ${cx + wide + 34},${cy - 66} ${cx + wide + 34},${cy + 18} ${cx + wide},${cy + 46}`}
        fill="#c96a86"
      />
    </g>
  );
}

const HEADING: Record<string, number> = {
  north: -90,
  east: 0,
  south: 90,
  west: 180,
};
const TURN_DEGREES: Record<string, number> = {
  quarter: 90,
  half: 180,
  'three-quarter': 270,
  full: 360,
};

export function Scene({ level, setup, onSet }: SceneProps) {
  const background = (
    <>
      <rect width="480" height="260" fill="#fdf0d5" />
      <circle cx="446" cy="32" r="19" fill="#ffc933" />
      <rect y="226" width="480" height="34" fill="#d9b380" />
      <rect
        x="18"
        y="52"
        width="54"
        height="174"
        fill="#e8cfa3"
        stroke="#b08954"
        strokeWidth="2"
      />
      {list(5).map((i) => (
        <line
          key={i}
          x1="18"
          y1={86 + i * 34}
          x2="72"
          y2={86 + i * 34}
          stroke="#b08954"
          strokeWidth="2"
        />
      ))}
      <Mira x={434} y={150} />
    </>
  );

  if (level.mode === 'turn') {
    const start = HEADING[String(level.goal.startFacing)] ?? -90;
    const swing =
      (TURN_DEGREES[String(setup.amount)] ?? 90) *
      (setup.direction === 'anticlockwise' ? -1 : 1);
    const end = start + swing;
    const cx = 220;
    const cy = 128;
    const point = (degrees: number, r: number) =>
      [
        cx + r * Math.cos((degrees * Math.PI) / 180),
        cy + r * Math.sin((degrees * Math.PI) / 180),
      ] as const;
    return (
      <>
        {background}
        <circle
          cx={cx}
          cy={cy}
          r="88"
          fill="#fff8ec"
          stroke="#b08954"
          strokeWidth="3"
        />
        {(['north', 'east', 'south', 'west'] as const).map((dir) => {
          const [x, y] = point(HEADING[dir], 72);
          return (
            <Label key={dir} x={x} y={y + 6} size={17}>
              {dir[0].toUpperCase()}
            </Label>
          );
        })}
        <Arrow from={[cx, cy]} to={point(start, 58)} color="#9aa7b1" dashed />
        <Arrow from={[cx, cy]} to={point(end, 66)} color="#c0392b" />
        <circle
          cx={cx}
          cy={cy}
          r="9"
          fill="#f2b01e"
          stroke={ink}
          strokeWidth="2"
        />
        <Label x={220} y={30} size={17}>
          {`${DIRECTIONS[String(setup.direction)]?.split(' (')[0] ?? ''} · ${AMOUNTS[String(setup.amount)] ?? ''}`}
        </Label>
        <Label x={220} y={248} size={16}>
          {`${setup.rightAngles} right angles · faces ${FACING[String(setup.facing)] ?? ''}`}
        </Label>
        <rect
          className="ls-game-touch"
          x="132"
          y="40"
          width="176"
          height="176"
          fill="transparent"
          onClick={() =>
            onSet(
              'amount',
              setup.amount === 'quarter'
                ? 'half'
                : setup.amount === 'half'
                  ? 'three-quarter'
                  : setup.amount === 'three-quarter'
                    ? 'full'
                    : 'quarter',
            )
          }
        />
      </>
    );
  }

  if (level.mode === 'lines') {
    const rail = String(setup.railPair);
    const rung = String(setup.rungJoin);
    const railTilt = rail === 'parallel' ? 0 : rail === 'crossing' ? 34 : 90;
    const rungTilt =
      rung === 'perpendicular' ? 0 : rung === 'parallel' ? 90 : 32;
    return (
      <>
        {background}
        <rect
          x="96"
          y="24"
          width="264"
          height="196"
          rx="10"
          fill="#fff8ec"
          stroke="#b08954"
          strokeWidth="3"
        />
        <g transform={`rotate(${-railTilt / 4} 180 122)`}>
          <line
            x1="180"
            y1="44"
            x2="180"
            y2="202"
            stroke="#7b5233"
            strokeWidth="10"
            strokeLinecap="round"
          />
        </g>
        <g transform={`rotate(${railTilt / 4} 292 122)`}>
          <line
            x1="292"
            y1="44"
            x2="292"
            y2="202"
            stroke="#7b5233"
            strokeWidth="10"
            strokeLinecap="round"
          />
        </g>
        {list(4).map((i) => (
          <g key={i} transform={`rotate(${rungTilt} 236 ${72 + i * 38})`}>
            <line
              x1="168"
              y1={72 + i * 38}
              x2="304"
              y2={72 + i * 38}
              stroke="#c0392b"
              strokeWidth="8"
              strokeLinecap="round"
            />
          </g>
        ))}
        {rung === 'perpendicular' && (
          <path
            d="M180 86h16v-14M292 86h-16v-14"
            stroke={ink}
            strokeWidth="3"
            fill="none"
          />
        )}
        <Label x={228} y={248} size={16}>
          {`Rails: ${rail} · Rungs: ${rung} · ${setup.rightAngles} right angles`}
        </Label>
      </>
    );
  }

  if (
    level.mode === 'shape-2d' ||
    level.mode === 'symmetry' ||
    level.mode === 'design-frame'
  ) {
    const shape = String(setup.shape);
    const fold = String(setup.fold ?? 'none');
    return (
      <>
        {background}
        <rect
          x="96"
          y="24"
          width="264"
          height="196"
          rx="10"
          fill="#fff8ec"
          stroke="#b08954"
          strokeWidth="3"
        />
        <FlatShape shape={shape} cx={228} cy={116} r={66} fill="#7fb5b5" />
        {fold === 'vertical' && (
          <line
            x1="228"
            y1="36"
            x2="228"
            y2="198"
            stroke="#c0392b"
            strokeWidth="4"
            strokeDasharray="9 7"
          />
        )}
        {fold === 'horizontal' && (
          <line
            x1="146"
            y1="116"
            x2="310"
            y2="116"
            stroke="#c0392b"
            strokeWidth="4"
            strokeDasharray="9 7"
          />
        )}
        {fold === 'diagonal' && (
          <line
            x1="166"
            y1="54"
            x2="290"
            y2="178"
            stroke="#c0392b"
            strokeWidth="4"
            strokeDasharray="9 7"
          />
        )}
        <Label x={228} y={42} size={17}>
          {SHAPES[shape]?.label ?? 'Shape'}
        </Label>
        <Label x={228} y={248} size={16}>
          {level.mode === 'shape-2d'
            ? `${setup.sides} sides · ${setup.vertices} vertices · ${setup.rightAngles} right angles`
            : `${setup.symmetryLines} symmetry lines · fold: ${FOLDS[fold]?.split(' (')[0] ?? fold}`}
        </Label>
        <rect
          className="ls-game-touch"
          x="150"
          y="48"
          width="156"
          height="140"
          fill="transparent"
          onClick={() =>
            'symmetryLines' in setup &&
            onSet('symmetryLines', (clamp(setup.symmetryLines, 0, 6) + 1) % 7)
          }
        />
      </>
    );
  }

  const shape = String(setup.shape);
  return (
    <>
      {background}
      <rect
        x="96"
        y="24"
        width="264"
        height="196"
        rx="10"
        fill="#fff8ec"
        stroke="#b08954"
        strokeWidth="3"
      />
      {level.mode === 'structure' && (
        <rect
          x="150"
          y="168"
          width="156"
          height="44"
          fill="#e8cfa3"
          stroke={ink}
          strokeWidth="3"
        />
      )}
      <SolidShape
        shape={shape}
        cx={218}
        cy={level.mode === 'structure' ? 108 : 122}
      />
      <Label x={228} y={42} size={17}>
        {SHAPES[shape]?.label ?? 'Solid'}
      </Label>
      <Label x={228} y={248} size={16}>
        {`${setup.faces} faces · ${setup.vertices} vertices · ${setup.edges} edges`}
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
    turn?: Solid['turn'],
  ) =>
    solids.push({ shape: 'box', at: [x, y, z], size: [w, h, d], color, turn });
  box(0, -0.12, 0, 5.4, 0.24, 3.4, '#d9b380');
  box(-2.1, 0.8, -0.9, 0.8, 1.6, 0.8, '#e8cfa3');
  box(-2.1, 1.85, -0.9, 0.95, 0.5, 0.95, '#c96a2b');
  // Mira, standing by the work.
  solids.push({
    shape: 'capsule',
    at: [2.15, 0.55, 0.7],
    size: [0.42, 1.1, 0.42],
    color: '#c9a06b',
  });
  solids.push({
    shape: 'sphere',
    at: [2.15, 1.28, 0.7],
    size: [0.46, 0.46, 0.46],
    color: '#c9a06b',
  });
  solids.push({
    shape: 'cylinder',
    at: [2.15, 1.62, 0.7],
    size: [0.55, 0.34, 0.55],
    color: '#f2b01e',
    sides: 3,
    taper: 0.15,
  });

  if (level.mode === 'turn') {
    const start = HEADING[String(level.goal.startFacing)] ?? -90;
    const swing =
      (TURN_DEGREES[String(setup.amount)] ?? 90) *
      (setup.direction === 'anticlockwise' ? -1 : 1);
    const end = ((start + swing) * Math.PI) / 180;
    solids.push({
      shape: 'cylinder',
      at: [0, 0.08, 0],
      size: [2.6, 0.16, 2.6],
      color: '#fff8ec',
    });
    box(0, 0.75, 0, 0.24, 1.5, 0.24, '#7b5233');
    box(
      Math.cos(end) * 0.85,
      1.45,
      Math.sin(end) * 0.85,
      1.9,
      0.14,
      0.14,
      '#c0392b',
      [-((start + swing) as number), 0, 0],
    );
    solids.push({
      shape: 'sphere',
      at: [Math.cos(end) * 1.7, 1.45, Math.sin(end) * 1.7],
      size: [0.3, 0.3, 0.3],
      color: '#f2b01e',
    });
    for (let i = 0; i < clamp(setup.rightAngles, 0, 4); i++)
      box(-1.5 + i * 0.42, 0.18, 1.25, 0.34, 0.36, 0.34, '#7fb5b5');
  } else if (level.mode === 'lines') {
    const tilt =
      setup.railPair === 'parallel'
        ? 0
        : setup.railPair === 'crossing'
          ? 14
          : 45;
    box(-0.75, 1, 0, 0.16, 2.2, 0.16, '#7b5233', [0, 0, tilt]);
    box(0.75, 1, 0, 0.16, 2.2, 0.16, '#7b5233', [0, 0, -tilt]);
    const rungTilt =
      setup.rungJoin === 'perpendicular'
        ? 0
        : setup.rungJoin === 'parallel'
          ? 80
          : 30;
    for (let i = 0; i < 4; i++)
      box(0, 0.35 + i * 0.48, 0.05, 1.8, 0.13, 0.13, '#c0392b', [
        0,
        0,
        rungTilt,
      ]);
  } else if (
    level.mode === 'shape-2d' ||
    level.mode === 'symmetry' ||
    level.mode === 'design-frame'
  ) {
    const shape = String(setup.shape);
    const sides = SHAPES[shape]?.sides ?? 4;
    solids.push({
      shape: 'cylinder',
      at: [0, 1.05, 0],
      size: [2.1, 0.22, 2.1],
      color: '#7fb5b5',
      sides: Math.max(3, Math.min(8, sides)),
      turn: [0, 90, 0],
    });
    if (setup.fold && setup.fold !== 'none')
      box(
        0,
        1.05,
        0.18,
        setup.fold === 'horizontal' ? 2.2 : 0.09,
        setup.fold === 'horizontal' ? 0.09 : 2.2,
        0.06,
        '#c0392b',
        setup.fold === 'diagonal' ? [0, 0, 45] : undefined,
      );
    for (let i = 0; i < clamp(setup.symmetryLines, 0, 6); i++)
      box(-1.25 + i * 0.5, 0.16, 1.2, 0.36, 0.32, 0.36, '#f2b01e');
  } else {
    const shape = String(setup.shape);
    if (level.mode === 'structure') box(0, 0.35, 0, 2.2, 0.7, 1.5, '#e8cfa3');
    const baseY = level.mode === 'structure' ? 1.25 : 0.85;
    if (shape === 'triangular-prism')
      solids.push({
        shape: 'cylinder',
        at: [0, baseY, 0],
        size: [1.9, 1.7, 1.9],
        color: '#f2b01e',
        sides: 3,
        turn: [90, 0, 0],
      });
    else if (shape === 'square-pyramid')
      solids.push({
        shape: 'cone',
        at: [0, baseY, 0],
        size: [2.1, 1.5, 2.1],
        color: '#7fb5b5',
        sides: 4,
      });
    else
      box(
        0,
        baseY - 0.1,
        0,
        shape === 'cuboid' ? 2.4 : 1.6,
        1.5,
        1.5,
        '#e88ca0',
      );
    for (let i = 0; i < clamp(setup.faces, 0, 8); i++)
      box(-1.55 + i * 0.44, 0.16, 1.25, 0.34, 0.32, 0.34, '#4f8f8f');
  }

  return {
    solids: solids.slice(0, 200),
    focus: [0, 0.9, 0],
    distance: 7.5,
    sky: '#fdf0d5',
    horizon: '#f7ddae',
    lighting: 'day',
  };
}
