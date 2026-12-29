import type { ReactNode } from 'react';
import { items } from '@/lib/games/level';
import {
  MOVE_NAMES,
  PINS_AT,
  SPINNER,
  TOYS,
  TOY_MOVES,
  rollDistance,
  spin,
  stoneEffort,
} from '@/lib/games/toy-parade';
import type { Model3D, Solid } from '@/lib/three-d/model';
import {
  Arrow,
  Label,
  Lines,
  ink,
  list,
  scatter,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

const stage = '#fdf3e1';
const floor = '#e9c891';
const colours: Readonly<Record<string, string>> = {
  red: '#e63946',
  yellow: '#ffd166',
  blue: '#3a7bd5',
};

function Stage({ children }: { children?: ReactNode }) {
  return (
    <>
      <rect width="480" height="260" fill={stage} />
      <rect y="200" width="480" height="60" fill={floor} />
      <path d="M0 0h480v18q-60 14-120 0t-120 0t-120 0t-120 0z" fill="#b5374a" />
      {children}
    </>
  );
}

/** A simple person: a head and a body, with hands drawn where they touch. */
function Person({
  x,
  y,
  color,
  label,
  scale = 1,
}: {
  x: number;
  y: number;
  color: string;
  label?: string;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle cy="-62" r="13" fill="#c98b5e" stroke={ink} strokeWidth="2" />
      <rect
        x="-12"
        y="-48"
        width="24"
        height="40"
        rx="8"
        fill={color}
        stroke={ink}
        strokeWidth="2"
      />
      <line x1="-6" y1="-8" x2="-8" y2="10" stroke={ink} strokeWidth="5" />
      <line x1="6" y1="-8" x2="8" y2="10" stroke={ink} strokeWidth="5" />
      {label && (
        <Label x={0} y={-82} size={14}>
          {label}
        </Label>
      )}
    </g>
  );
}

function Toy({ id, x, y }: { id: string; x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {id === 'top' && (
        <path
          d="M-16 -10h32l-16 26z"
          fill="#e63946"
          stroke={ink}
          strokeWidth="2"
        />
      )}
      {id === 'car' && (
        <>
          <rect
            x="-20"
            y="-12"
            width="40"
            height="16"
            rx="5"
            fill="#3a7bd5"
            stroke={ink}
            strokeWidth="2"
          />
          <circle cx="-11" cy="6" r="5" fill={ink} />
          <circle cx="11" cy="6" r="5" fill={ink} />
        </>
      )}
      {id === 'parachute' && (
        <>
          <path
            d="M-20 -6a20 16 0 0 1 40 0z"
            fill="#2a9d8f"
            stroke={ink}
            strokeWidth="2"
          />
          <path d="M-20 -6L0 14L20 -6" stroke={ink} fill="none" />
          <circle cy="16" r="4" fill="#f4a261" />
        </>
      )}
      {id === 'horse' && (
        <>
          <path
            d="M-22 10q22 12 44 0"
            stroke="#8a5a2b"
            strokeWidth="4"
            fill="none"
          />
          <rect
            x="-14"
            y="-12"
            width="26"
            height="14"
            rx="6"
            fill="#c98b5e"
            stroke={ink}
            strokeWidth="2"
          />
          <rect
            x="10"
            y="-22"
            width="8"
            height="14"
            rx="3"
            fill="#c98b5e"
            stroke={ink}
            strokeWidth="2"
          />
        </>
      )}
      {id === 'boat' && (
        <>
          <line x1="0" y1="-24" x2="0" y2="-4" stroke={ink} strokeWidth="2" />
          <path
            d="M-18 -4h36l-8 12h-20z"
            fill="#e8772e"
            stroke={ink}
            strokeWidth="2"
          />
        </>
      )}
      {id === 'spring' && (
        <>
          <path
            d="M-22 -14h14v10h14v10h14v10"
            stroke="#8a5a2b"
            strokeWidth="3"
            fill="none"
          />
          <path
            d="M-16 -22q4 -8 8 0q4 -8 8 0"
            stroke="#9aa5b1"
            strokeWidth="3"
            fill="none"
          />
        </>
      )}
    </g>
  );
}

/** Where each move arrow points, relative to the toy. */
const arrowFor: Readonly<Record<string, [[number, number], [number, number]]>> =
  {
    right: [
      [-20, 0],
      [24, 0],
    ],
    down: [
      [0, -16],
      [0, 24],
    ],
    curve: [
      [-18, -12],
      [22, 18],
    ],
  };

function MoveArrow({ move, x, y }: { move: string; x: number; y: number }) {
  if (move === 'round')
    return (
      <path
        d={`M${x - 14} ${y}a14 10 0 1 1 14 10`}
        stroke="#e8772e"
        strokeWidth="4"
        fill="none"
      />
    );
  if (move === 'rock')
    return (
      <g>
        <Arrow from={[x, y]} to={[x - 22, y]} color="#e8772e" />
        <Arrow from={[x, y]} to={[x + 22, y]} color="#e8772e" />
      </g>
    );
  const [from, to] = arrowFor[move] ?? arrowFor.right;
  return (
    <Arrow
      from={[x + from[0], y + from[1]]}
      to={[x + to[0], y + to[1]]}
      color="#e8772e"
    />
  );
}

function Crate({ x }: { x: number }) {
  return (
    <g>
      <rect
        x={x - 40}
        y="140"
        width="80"
        height="56"
        rx="6"
        fill="#c98b5e"
        stroke={ink}
        strokeWidth="3"
      />
      <path
        d={`M${x - 40} 140l80 56M${x + 40} 140l-80 56`}
        stroke="#8a5a2b"
        strokeWidth="3"
      />
      <circle cx={x - 24} cy="200" r="7" fill={ink} />
      <circle cx={x + 24} cy="200" r="7" fill={ink} />
    </g>
  );
}

function Spinner({
  pointer,
  cx = 240,
  cy = 120,
  r = 80,
}: {
  pointer: number;
  cx?: number;
  cy?: number;
  r?: number;
}) {
  return (
    <g>
      {SPINNER.map((colour, i) => {
        const a0 = ((i * 60 - 30 - 90) * Math.PI) / 180;
        const a1 = ((i * 60 + 30 - 90) * Math.PI) / 180;
        return (
          <path
            key={i}
            d={`M${cx} ${cy}L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)}A${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}z`}
            fill={colours[colour]}
            stroke={ink}
            strokeWidth="2"
          />
        );
      })}
      <g transform={`rotate(${pointer * 60} ${cx} ${cy})`}>
        <line
          x1={cx}
          y1={cy + 20}
          x2={cx}
          y2={cy - r + 14}
          stroke={ink}
          strokeWidth="6"
        />
        <path
          d={`M${cx - 10} ${cy - r + 20}L${cx} ${cy - r + 2}L${cx + 10} ${cy - r + 20}z`}
          fill={ink}
        />
        <circle cx={cx} cy={cy + 22} r="8" fill={ink} />
      </g>
      <circle cx={cx} cy={cy} r="6" fill="#fff" stroke={ink} strokeWidth="2" />
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const { mode, goal } = level;

  if (mode === 'race') {
    return (
      <Stage>
        {list(2).map((row) => (
          <g key={row}>
            {list(6).map((i) => (
              <rect
                key={i}
                x={90 + i * 54}
                y={row ? 196 : 116}
                width="52"
                height="18"
                fill={i % 2 ? '#f3e2bf' : '#e3cb98'}
                stroke="#b08d57"
              />
            ))}
            <line
              x1="414"
              y1={row ? 150 : 70}
              x2="414"
              y2={row ? 214 : 134}
              stroke={ink}
              strokeWidth="3"
            />
            <path
              d={`M414 ${row ? 150 : 70}h24l-6 8l6 8h-24z`}
              fill="#e63946"
            />
          </g>
        ))}
        {/* After three beats the runner is at the flag and the walker is halfway. */}
        <Person
          x={tested ? 250 : 100}
          y={124}
          color="#3a7bd5"
          label="Walker"
          scale={1.1}
        />
        <Person
          x={tested ? 400 : 100}
          y={204}
          color="#e8772e"
          label="Runner"
          scale={0.8}
        />
        {tested && (
          <Label x={240} y={248} size={14}>
            After 3 beats
          </Label>
        )}
      </Stage>
    );
  }

  if (mode === 'bowl') {
    const push = String(setup.push ?? 'small');
    const stopAt = tested ? rollDistance(push) : 0;
    const space = 50;
    return (
      <Stage>
        <rect
          x="30"
          y="150"
          width="420"
          height="40"
          fill="#f3e2bf"
          stroke="#b08d57"
        />
        {list(PINS_AT + 1).map((i) => (
          <line
            key={i}
            x1={50 + i * space}
            y1="190"
            x2={50 + i * space}
            y2="198"
            stroke={ink}
            strokeWidth="2"
          />
        ))}
        {list(10).map((i) => {
          const fallen = tested && stopAt >= PINS_AT && i % 3 !== 1;
          const x = 50 + PINS_AT * space + 10 + (i % 4) * 12;
          return (
            <g key={i} transform={`rotate(${fallen ? 70 : 0} ${x} 170)`}>
              <rect
                x={x - 4}
                y={150 - (i % 3) * 4}
                width="8"
                height="22"
                rx="4"
                fill="#fff"
                stroke={ink}
                strokeWidth="1.5"
              />
            </g>
          );
        })}
        <circle
          cx={50 + stopAt * space}
          cy="170"
          r="14"
          fill="#3a7bd5"
          stroke={ink}
          strokeWidth="2"
        />
        <Person x={40} y={190} color="#2a9d8f" scale={0.8} />
        {!tested && (
          <Arrow
            from={[60, 170]}
            to={[push === 'big' ? 130 : 90, 170]}
            color="#e8772e"
          />
        )}
        <Label x={240} y={60}>
          {push === 'big' ? 'Big push' : 'Very small push'}
        </Label>
      </Stage>
    );
  }

  if (mode === 'tally') {
    const counts = [
      ['walk', '#9aa5b1'],
      ['fly', '#3a7bd5'],
      ['jump', '#c98b5e'],
    ] as const;
    const animals = counts.flatMap(([key, color]) =>
      list(Number(goal[key])).map(() => color),
    );
    const spots = scatter(animals.length, 20, 30, 270, 190);
    return (
      <Stage>
        {animals.map((color, i) => (
          <circle
            key={i}
            cx={spots[i][0]}
            cy={spots[i][1]}
            r="11"
            fill={color}
            stroke={ink}
            strokeWidth="1.5"
          />
        ))}
        <rect
          x="310"
          y="30"
          width="160"
          height="190"
          rx="10"
          fill="#fff"
          stroke={ink}
          strokeWidth="2"
        />
        {counts.map(([key, color], row) => {
          const n = Number(setup[key] ?? 0);
          return (
            <g key={key} transform={`translate(322 ${62 + row * 50})`}>
              <circle r="9" fill={color} stroke={ink} />
              {list(n).map((i) =>
                (i + 1) % 5 === 0 ? (
                  <line
                    key={i}
                    x1={14 + Math.floor(i / 5) * 40}
                    y1="10"
                    x2={14 + Math.floor(i / 5) * 40 + 32}
                    y2="-10"
                    stroke={ink}
                    strokeWidth="2.5"
                  />
                ) : (
                  <line
                    key={i}
                    x1={20 + Math.floor(i / 5) * 40 + (i % 5) * 7}
                    y1="-10"
                    x2={20 + Math.floor(i / 5) * 40 + (i % 5) * 7}
                    y2="10"
                    stroke={ink}
                    strokeWidth="2.5"
                  />
                ),
              )}
            </g>
          );
        })}
        <Label x={390} y={205} size={15}>
          {`Altogether: ${setup.total ?? 0}`}
        </Label>
      </Stage>
    );
  }

  if (mode === 'arrows') {
    const toys = ['top', ...items(goal.toys)];
    return (
      <Stage>
        {toys.map((id, i) => {
          const x = 50 + i * 76;
          const move = id === 'top' ? 'round' : String(setup[id] ?? '');
          const right = id !== 'top' && tested && setup[id] === TOY_MOVES[id];
          return (
            <g key={id}>
              <rect
                x={x - 34}
                y="60"
                width="68"
                height="130"
                rx="10"
                fill="#fff"
                stroke={right ? '#2a9d8f' : '#d5c4a1'}
                strokeWidth="3"
              />
              <Toy id={id} x={x} y={100} />
              {move && <MoveArrow move={move} x={x} y={150} />}
              <Lines
                x={x}
                y={212}
                text={id === 'top' ? 'Spinning top' : TOYS[id]}
                size={11}
                width={12}
              />
            </g>
          );
        })}
        <Label x={240} y={40} size={15}>
          {MOVE_NAMES.round + ' for the top'}
        </Label>
      </Stage>
    );
  }

  if (mode === 'yard') {
    const left = goal.dir === 'left';
    const moved = tested && setup.dir === goal.dir ? (left ? -50 : 50) : 0;
    const cx = 240 + moved;
    return (
      <Stage>
        <Crate x={cx} />
        {/* The rope worker always stands back from the crate; the pusher touches it. */}
        <Person
          x={left ? 90 + moved : cx - 58}
          y={196}
          color="#3a7bd5"
          label="A"
        />
        <Person
          x={left ? cx + 58 : 390 + moved}
          y={196}
          color="#e8772e"
          label="B"
        />
        {left ? (
          <>
            <line
              x1={104 + moved}
              y1="160"
              x2={cx - 40}
              y2="166"
              stroke="#8a5a2b"
              strokeWidth="4"
            />
            <rect x={cx + 40} y="150" width="8" height="18" fill="#c98b5e" />
          </>
        ) : (
          <>
            <rect x={cx - 48} y="150" width="8" height="18" fill="#c98b5e" />
            <line
              x1={cx + 40}
              y1="166"
              x2={376 + moved}
              y2="160"
              stroke="#8a5a2b"
              strokeWidth="4"
            />
          </>
        )}
        {tested && (
          <Arrow
            from={[cx, 120]}
            to={[
              cx +
                (setup.dir === 'right' ? 50 : setup.dir === 'left' ? -50 : 0),
              setup.dir === 'up' ? 80 : setup.dir === 'down' ? 140 : 120,
            ]}
            color="#e8772e"
          />
        )}
      </Stage>
    );
  }

  if (mode === 'stone') {
    const effort = stoneEffort(String(setup.a), String(setup.b));
    const shift = tested ? effort * 25 : 0;
    const x = 240 + shift;
    const helper = (
      side: unknown,
      slot: number,
      color: string,
      label: string,
    ) => {
      const onLeft = side === 'left';
      const px = onLeft ? x - 70 - slot * 34 : x + 70 + slot * 34;
      return (
        <g key={label}>
          <Person x={px} y={196} color={color} label={label} scale={0.85} />
          <Arrow
            from={[px + (onLeft ? 10 : -10), 150]}
            to={[px + (onLeft ? 40 : -40), 150]}
            color="#e8772e"
          />
        </g>
      );
    };
    const aLeft = setup.a === 'left';
    const bLeft = setup.b === 'left';
    return (
      <Stage>
        <ellipse
          cx={x}
          cy="170"
          rx="44"
          ry="30"
          fill="#8d8d8d"
          stroke={ink}
          strokeWidth="3"
        />
        {helper(setup.a, 0, '#3a7bd5', '1')}
        {helper(setup.b, aLeft === bLeft ? 1 : 0, '#e8772e', '2')}
        <Label x={240} y={60}>
          {effort === 0
            ? 'Equal and opposite pushes'
            : effort > 0
              ? 'Both push right'
              : 'Both push left'}
        </Label>
      </Stage>
    );
  }

  if (mode === 'trolley') {
    const right = goal.dir === 'right';
    const turn = setup.wheel === 'clockwise' ? 90 : -90;
    const hamster =
      setup.hamster === 'faster' ? 2 : setup.hamster === 'slower' ? 0.5 : 0;
    return (
      <Stage>
        <rect
          x="120"
          y="120"
          width="140"
          height="56"
          rx="8"
          fill="#9aa5b1"
          stroke={ink}
          strokeWidth="3"
        />
        <line x1="120" y1="130" x2="96" y2="100" stroke={ink} strokeWidth="4" />
        <Person x={76} y={196} color="#e57399" label="Mia" />
        <g transform={tested ? `rotate(${turn} 150 190)` : undefined}>
          <circle cx="150" cy="190" r="14" fill={ink} />
          <circle cx="150" cy="178" r="4" fill="#ffd166" />
        </g>
        <circle cx="230" cy="190" r="14" fill={ink} />
        <Arrow from={[190, 90]} to={[right ? 250 : 130, 90]} color="#e8772e" />
        <circle
          cx="380"
          cy="130"
          r="56"
          fill="none"
          stroke="#8a5a2b"
          strokeWidth="6"
        />
        <g transform={tested ? `rotate(${hamster * 45} 380 130)` : undefined}>
          <circle cx="380" cy="74" r="6" fill="#ffd166" />
        </g>
        <ellipse cx="380" cy="176" rx="14" ry="9" fill="#d4a373" />
        <Label x={380} y={225} size={14}>
          Hamster wheel
        </Label>
      </Stage>
    );
  }

  if (mode === 'spinner') {
    const start = Number(goal.start);
    const steps = Number(setup.steps ?? 0);
    const end = spin(start, steps, setup.way === 'clockwise');
    return (
      <Stage>
        <Spinner pointer={tested ? end : start} />
        <Label x={410} y={70} size={14}>
          {`Start: ${SPINNER[start]}`}
        </Label>
        <Label x={410} y={95} size={14}>
          {`${steps} ${setup.way === 'clockwise' ? 'clockwise' : 'anticlockwise'}`}
        </Label>
        <Arrow
          from={[70, 70]}
          to={[setup.way === 'clockwise' ? 110 : 30, 70]}
          color="#e8772e"
        />
      </Stage>
    );
  }

  // Parade square: wagon, drum and dial.
  const dialTurn =
    tested && setup.dial === 'clockwise' ? 180 : tested ? -180 : 0;
  return (
    <Stage>
      <rect
        x="40"
        y="150"
        width="90"
        height="40"
        rx="6"
        fill="#e57399"
        stroke={ink}
        strokeWidth="2"
      />
      <line x1="130" y1="160" x2="170" y2="150" stroke={ink} strokeWidth="4" />
      <Person x={185} y={196} color="#3a7bd5" label="Keeper" scale={0.85} />
      <ellipse
        cx="290"
        cy="176"
        rx="22"
        ry="20"
        fill="#e8772e"
        stroke={ink}
        strokeWidth="2"
      />
      {setup.drum === 'pad' && (
        <rect x="320" y="150" width="14" height="50" rx="5" fill="#2a9d8f" />
      )}
      <circle
        cx="410"
        cy="100"
        r="44"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
      {['12', '3', '6', '9'].map((n, i) => (
        <Label
          key={n}
          x={410 + 32 * Math.sin((i * Math.PI) / 2)}
          y={106 - 32 * Math.cos((i * Math.PI) / 2)}
          size={13}
        >
          {n}
        </Label>
      ))}
      <g transform={`rotate(${dialTurn} 410 100)`}>
        <line
          x1="410"
          y1="100"
          x2="410"
          y2="68"
          stroke="#e63946"
          strokeWidth="5"
        />
      </g>
    </Stage>
  );
}

const box = (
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
const ball = (
  at: Solid['at'],
  r: number,
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({
  shape: 'sphere',
  at,
  size: [r, r, r],
  color,
  ...extra,
});
const wheel = (at: Solid['at'], r: number, color = ink): Solid => ({
  shape: 'cylinder',
  at,
  size: [r, 0.06, r],
  color,
  turn: [0, 90],
});
const figure = (x: number, z: number, color: string, height = 1): Solid[] => [
  box([x, 0.25 * height, z], [0.18, 0.4 * height, 0.12], color),
  ball([x, 0.55 * height, z], 0.1, '#c98b5e'),
];

/** The parade as tabletop models, matching the flat picture’s state. */
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const tested = wasTested(outcome);
  const { mode, goal } = level;
  const table = box([0, -0.05, 0], [3.4, 0.1, 2], floor);
  const view = { focus: [0, 0.3, 0] as const, distance: 3.4, sky: stage };
  if (mode === 'race')
    return {
      solids: [
        table,
        ...list(6).flatMap((i) => [
          box(
            [-1.2 + i * 0.4, 0.01, -0.3],
            [0.38, 0.02, 0.3],
            i % 2 ? '#f3e2bf' : '#e3cb98',
          ),
          box(
            [-1.2 + i * 0.4, 0.01, 0.3],
            [0.38, 0.02, 0.3],
            i % 2 ? '#f3e2bf' : '#e3cb98',
          ),
        ]),
        box([1.2, 0.3, 0], [0.04, 0.6, 0.04], ink),
        box([1.3, 0.55, 0], [0.2, 0.12, 0.02], '#e63946'),
        ...figure(tested ? 0 : -1.2, -0.3, '#3a7bd5', 1.1),
        ...figure(tested ? 1.0 : -1.2, 0.3, '#e8772e', 0.8),
      ],
      ...view,
    };
  if (mode === 'bowl') {
    const at = tested ? rollDistance(String(setup.push)) : 0;
    const fallen = tested && at >= PINS_AT;
    return {
      solids: [
        table,
        box([0, 0.01, 0], [3, 0.02, 0.4], '#f3e2bf'),
        ball([-1.4 + at * 0.4, 0.1, 0], 0.1, '#3a7bd5'),
        ...list(10).map((i) => ({
          shape: 'cylinder' as const,
          at: [1.0 + (i % 4) * 0.08, 0.1, -0.12 + (i % 3) * 0.1] as const,
          size: [0.05, 0.2, 0.05] as const,
          color: '#ffffff',
          turn: [0, fallen && i % 3 !== 1 ? 80 : 0] as const,
        })),
      ],
      ...view,
    };
  }
  if (mode === 'tally') {
    const kinds = [
      ['walk', '#9aa5b1'],
      ['fly', '#3a7bd5'],
      ['jump', '#c98b5e'],
    ] as const;
    return {
      solids: [
        table,
        ...kinds.flatMap(([key, color], row) =>
          list(Number(setup[key] ?? 0)).map((i) =>
            box(
              [-1.2 + i * 0.2, 0.1, -0.5 + row * 0.5],
              [0.04, 0.2, 0.04],
              color,
            ),
          ),
        ),
      ],
      ...view,
    };
  }
  if (mode === 'arrows')
    return {
      solids: [
        table,
        {
          shape: 'cone',
          at: [-1.2, 0.15, 0],
          size: [0.15, 0.3, 0.15],
          color: '#e63946',
          turn: [0, 180],
        },
        box([-0.6, 0.1, 0], [0.3, 0.12, 0.16], '#3a7bd5'),
        {
          shape: 'sphere',
          at: [0, 0.5, 0],
          size: [0.2, 0.1, 0.2],
          color: '#2a9d8f',
        },
        box([0.6, 0.15, 0], [0.3, 0.12, 0.12], '#c98b5e', {
          turn: [0, 0, setup.horse === 'rock' && tested ? 12 : 0],
        }),
        box([1.2, 0.2, 0], [0.3, 0.08, 0.14], '#e8772e', {
          turn: [0, 0, setup.boat === 'rock' && tested ? -15 : 0],
        }),
      ],
      ...view,
    };
  if (mode === 'yard') {
    const left = goal.dir === 'left';
    const shift = tested && setup.dir === goal.dir ? (left ? -0.3 : 0.3) : 0;
    return {
      solids: [
        table,
        box([shift, 0.25, 0], [0.6, 0.4, 0.4], '#c98b5e'),
        wheel([shift - 0.2, 0.05, 0.22], 0.08),
        wheel([shift + 0.2, 0.05, 0.22], 0.08),
        ...figure(left ? -1.1 + shift : shift - 0.45, 0, '#3a7bd5'),
        ...figure(left ? shift + 0.45 : 1.1 + shift, 0, '#e8772e'),
        box(
          [
            left
              ? (-1.1 + shift + shift - 0.3) / 2
              : (1.1 + shift + shift + 0.3) / 2,
            0.3,
            0,
          ],
          [0.75, 0.02, 0.02],
          '#8a5a2b',
        ),
      ],
      ...view,
    };
  }
  if (mode === 'stone') {
    const effort = stoneEffort(String(setup.a), String(setup.b));
    const x = tested ? effort * 0.2 : 0;
    const same = setup.a === setup.b;
    const side = (value: unknown) => (value === 'left' ? -1 : 1);
    return {
      solids: [
        table,
        {
          shape: 'sphere',
          at: [x, 0.2, 0],
          size: [0.4, 0.25, 0.3],
          color: '#8d8d8d',
        },
        ...figure(x + side(setup.a) * 0.6, 0, '#3a7bd5', 0.85),
        ...figure(x + side(setup.b) * (same ? 0.9 : 0.6), 0, '#e8772e', 0.85),
      ],
      ...view,
    };
  }
  if (mode === 'trolley') {
    const clockwise = setup.wheel === 'clockwise';
    return {
      solids: [
        table,
        box([-0.3, 0.3, 0], [0.9, 0.35, 0.5], '#9aa5b1', { metal: true }),
        wheel([-0.6, 0.08, 0.27], 0.1),
        wheel([0, 0.08, 0.27], 0.1),
        ball(
          [-0.6, tested ? 0.08 : 0.16, tested ? 0.31 : 0.31],
          0.03,
          '#ffd166',
          { glow: 0.5 },
        ),
        ...figure(-1.1, 0, '#e57399'),
        {
          shape: 'cylinder',
          at: [1.0, 0.45, 0],
          size: [0.8, 0.12, 0.8],
          color: '#8a5a2b',
          turn: [0, 90, tested ? (clockwise ? -30 : 30) : 0],
        },
        ball([1.0, 0.12, 0], 0.08, '#d4a373'),
      ],
      ...view,
    };
  }
  if (mode === 'spinner') {
    const start = Number(goal.start);
    const end = tested
      ? spin(start, Number(setup.steps ?? 0), setup.way === 'clockwise')
      : start;
    return {
      solids: [
        table,
        ...SPINNER.map((colour, i) => {
          const a = (i * Math.PI) / 3;
          return box(
            [0.55 * Math.sin(a), 0.04, -0.55 * Math.cos(a)],
            [0.5, 0.04, 0.3],
            colours[colour],
            {
              turn: [-i * 60, 0],
            },
          );
        }),
        box([0, 0.1, 0], [0.06, 0.04, 1.0], ink, { turn: [-end * 60, 0] }),
        ball([0, 0.12, 0], 0.08, '#ffffff'),
      ],
      focus: [0, 0, 0],
      distance: 2.8,
      sky: stage,
    };
  }
  const turned = tested ? (setup.dial === 'clockwise' ? 180 : -180) : 0;
  return {
    solids: [
      table,
      box([-1.1, 0.15, 0], [0.5, 0.25, 0.35], '#e57399'),
      ...figure(-0.5, 0, '#3a7bd5', 0.85),
      {
        shape: 'cylinder',
        at: [0.3, 0.15, 0],
        size: [0.3, 0.3, 0.3],
        color: '#e8772e',
        turn: [0, 90],
      },
      ...(setup.drum === 'pad'
        ? [box([0.6, 0.15, 0], [0.06, 0.3, 0.4], '#2a9d8f')]
        : []),
      {
        shape: 'cylinder',
        at: [1.2, 0.5, -0.3],
        size: [0.6, 0.04, 0.6],
        color: '#ffffff',
        turn: [0, 90],
      },
      box(
        [
          1.2 + 0.13 * Math.sin((turned * Math.PI) / 180),
          0.5 + 0.13 * Math.cos((turned * Math.PI) / 180),
          -0.26,
        ],
        [0.04, 0.26, 0.02],
        '#e63946',
        { turn: [0, 0, -turned] },
      ),
    ],
    ...view,
  };
}
