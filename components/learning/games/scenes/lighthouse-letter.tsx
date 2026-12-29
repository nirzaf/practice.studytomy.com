import type { ReactNode } from 'react';
import {
  BRIGHT,
  MAKES_LIGHT,
  OBJECTS,
  SCENES,
  faceSun,
  mirrorSends,
} from '@/lib/games/lighthouse-letter';
import { items } from '@/lib/games/level';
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

const night = '#1d2b4f';
const day = '#cfe8f7';
const glow = '#ffd166';

function Room({
  dark = true,
  children,
}: {
  dark?: boolean;
  children?: ReactNode;
}) {
  return (
    <>
      <rect width="480" height="260" fill={dark ? night : day} />
      <rect
        y="210"
        width="480"
        height="50"
        fill={dark ? '#14213d' : '#9fc5a8'}
      />
      {children}
    </>
  );
}

/** A soft Sun symbol with its safety reminder, never drawn bright enough to dazzle. */
function Sun({ x, y, r = 26 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r + 10} fill={glow} opacity="0.3" />
      <circle cx={x} cy={y} r={r} fill="#f4b740" stroke={ink} strokeWidth="2" />
    </g>
  );
}

function Flame({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle r="16" fill={glow} opacity="0.35" />
      <path
        d="M0 -14C8 -4 7 6 0 8C-7 6 -8 -4 0 -14z"
        fill="#f59e0b"
        stroke={ink}
        strokeWidth="1.5"
      />
      <rect
        x="-5"
        y="8"
        width="10"
        height="26"
        fill="#f8f1e5"
        stroke={ink}
        strokeWidth="1.5"
      />
    </g>
  );
}

/** One object on the tray, drawn glowing when it makes light and shiny when it does not. */
function Thing({
  id,
  x,
  y,
  picked,
}: {
  id: string;
  x: number;
  y: number;
  picked?: string;
}) {
  const makes = MAKES_LIGHT.has(id);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="-34"
        y="-34"
        width="68"
        height="68"
        rx="10"
        fill={makes ? '#3b4a74' : '#2b3a63'}
        stroke={
          picked === 'yes' ? glow : picked === 'no' ? '#9aa5b1' : '#56648c'
        }
        strokeWidth="3"
      />
      {makes ? (
        <>
          <circle r="20" fill={glow} opacity="0.35" />
          <circle r="11" fill={id === 'lava' ? '#f97316' : glow} />
        </>
      ) : (
        <>
          <rect x="-16" y="-16" width="32" height="32" rx="6" fill="#c8d3de" />
          <path d="M-10 10L8 -10" stroke="#fff" strokeWidth="4" />
        </>
      )}
      <Lines x={0} y={50} text={OBJECTS[id]} size={11} width={14} fill="#fff" />
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const { mode, goal } = level;

  if (mode === 'sources') {
    const things = items(goal.items);
    return (
      <Room>
        <Label x={240} y={28} fill="#fff">
          Which things make their own light?
        </Label>
        {things.map((id, i) => (
          <Thing
            key={id}
            id={id}
            x={60 + i * 72}
            y={110}
            picked={String(setup[id] ?? '')}
          />
        ))}
      </Room>
    );
  }

  if (mode === 'jobs') {
    const power = (value: unknown) =>
      value === 'high' ? 1 : value === 'low' ? 0.35 : 0;
    const pitch = power(setup.pitch);
    const cabin = power(setup.cabin);
    return (
      <Room>
        <rect
          x="20"
          y="50"
          width="210"
          height="150"
          rx="10"
          fill="#2f7d4f"
          opacity={0.35 + pitch * 0.65}
        />
        <circle cx="70" cy="40" r="16" fill={glow} opacity={pitch} />
        <circle cx="180" cy="40" r="16" fill={glow} opacity={pitch} />
        <circle
          cx="125"
          cy="140"
          r="12"
          fill="#fff"
          opacity={0.3 + pitch * 0.7}
        />
        <Label x={125} y={230} fill="#fff">
          Football pitch
        </Label>
        <rect
          x="250"
          y="70"
          width="210"
          height="110"
          rx="50"
          fill="#d8dee9"
          opacity={0.25 + cabin * 0.75}
        />
        {list(4).map((i) => (
          <rect
            key={i}
            x={280 + i * 44}
            y="110"
            width="26"
            height="40"
            rx="6"
            fill="#5b6b8a"
          />
        ))}
        <circle cx="355" cy="80" r="10" fill={glow} opacity={cabin} />
        <Label x={355} y={230} fill="#fff">
          Plane cabin
        </Label>
      </Room>
    );
  }

  if (mode === 'candle') {
    return (
      <Room>
        <rect x="40" y="170" width="400" height="16" fill="#8a5a2b" />
        <rect
          x="250"
          y="40"
          width="160"
          height="130"
          rx="8"
          fill="#9fb6c9"
          stroke="#e5edf3"
          strokeWidth="6"
        />
        <Flame x={170} y={130} />
        <g opacity="0.6">
          <Flame x={330} y={130} scale={0.9} />
        </g>
        <g transform="translate(90 150)">
          <circle r="16" fill="#f4a261" />
          <circle cx="-8" cy="-16" r="6" fill="#f4a261" />
          <circle cx="8" cy="-16" r="6" fill="#f4a261" />
        </g>
        <Label x={330} y={30} fill="#fff">
          Mirror
        </Label>
        {tested && (
          <Lines
            x={240}
            y={220}
            text="Cover the mirror: one flame is left."
            size={14}
            width={40}
            fill="#fff"
          />
        )}
      </Room>
    );
  }

  if (mode === 'bright') {
    return (
      <Room>
        {items(goal.items).map((id, i) => {
          const bright = BRIGHT[id];
          const picked = setup[id];
          return (
            <g key={id} transform={`translate(${60 + i * 120} 110)`}>
              <circle
                r={bright ? 44 : 24}
                fill={glow}
                opacity={bright ? 0.5 : 0.25}
              />
              <circle r={bright ? 18 : 9} fill={glow} />
              <Label x={0} y={80} size={13} fill="#fff">
                {SCENES[id]}
              </Label>
              {picked && (
                <Label x={0} y={98} size={12} fill={glow}>
                  {String(picked)}
                </Label>
              )}
            </g>
          );
        })}
      </Room>
    );
  }

  if (mode === 'corner') {
    const on = setup.lamp === 'on';
    const open = setup.shutter === 'open';
    const goes = mirrorSends(String(setup.tilt));
    const targetY = goal.target === 'north' ? 40 : 220;
    const endY = goes === 'north' ? 40 : goes === 'south' ? 220 : 130;
    const reached = on && open && goes === goal.target;
    return (
      <Room>
        <rect
          x="30"
          y="110"
          width="50"
          height="40"
          rx="8"
          fill={on ? glow : '#6b7280'}
          stroke={ink}
          strokeWidth="2"
        />
        <rect
          x="150"
          y="100"
          width="12"
          height="60"
          fill={open ? 'none' : '#475569'}
          stroke="#94a3b8"
          strokeWidth="2"
        />
        <line
          x1="280"
          y1={goes === 'north' ? 150 : 110}
          x2="320"
          y2={goes === 'north' ? 110 : 150}
          stroke="#e5edf3"
          strokeWidth="8"
          transform={goes === 'back' ? 'rotate(45 300 130)' : undefined}
        />
        <polygon
          points={`300,${targetY - 16} 306,${targetY - 4} 318,${targetY - 2} 308,${targetY + 6} 312,${targetY + 18} 300,${targetY + 10} 288,${targetY + 18} 292,${targetY + 6} 282,${targetY - 2} 294,${targetY - 4}`}
          fill={reached && tested ? glow : '#94a3b8'}
        />
        {on && (
          <Arrow
            from={[80, 130]}
            to={open ? [290, 130] : [148, 130]}
            color={glow}
          />
        )}
        {on &&
          open &&
          tested &&
          (goes === 'back' ? (
            <Arrow from={[290, 130]} to={[180, 130]} color={glow} dashed />
          ) : (
            <Arrow
              from={[300, 130]}
              to={[300, endY + (goes === 'north' ? 20 : -20)]}
              color={glow}
            />
          ))}
        <Label x={55} y={175} size={13} fill="#fff">
          Lamp
        </Label>
        <Label x={156} y={185} size={13} fill="#fff">
          Shutter
        </Label>
      </Room>
    );
  }

  if (mode === 'cave') {
    const light =
      setup.colours === 'bright' ? 1 : setup.colours === 'dim' ? 0.4 : 0.05;
    return (
      <Room>
        <path d="M0 260V80Q240 -20 480 80V260z" fill="#0b1020" />
        <g opacity={light}>
          <rect x="170" y="110" width="140" height="90" rx="6" fill="#fff" />
          <rect
            x="185"
            y="125"
            width="50"
            height="30"
            fill={light > 0.5 ? '#e63946' : '#777'}
          />
          <rect
            x="245"
            y="125"
            width="50"
            height="30"
            fill={light > 0.5 ? '#2a9d8f' : '#666'}
          />
          <rect
            x="185"
            y="165"
            width="110"
            height="20"
            fill={light > 0.5 ? '#f4a261' : '#888'}
          />
        </g>
        <circle cx="120" cy="90" r="12" fill={glow} opacity={light} />
        <Label x={240} y={240} fill="#fff">
          The Reading Cave
        </Label>
      </Room>
    );
  }

  if (mode === 'studio') {
    const sunX = goal.sun === 'left' ? 70 : 410;
    const litLeft = setup.lit === 'left';
    return (
      <Room>
        <Sun x={sunX} y={120} />
        <circle
          cx="240"
          cy="120"
          r="70"
          fill="#1e3a5f"
          stroke={ink}
          strokeWidth="3"
        />
        <path
          d={
            goal.sun === 'left'
              ? 'M240 50A70 70 0 0 0 240 190z'
              : 'M240 50A70 70 0 0 1 240 190z'
          }
          fill="#3fa7d6"
        />
        {setup.lit !== undefined && (
          <Label x={litLeft ? 200 : 280} y={125} size={13} fill="#fff">
            Lit?
          </Label>
        )}
        <Lines
          x={240}
          y={225}
          text="Never look straight at the Sun."
          size={14}
          width={40}
          fill="#fff"
        />
      </Room>
    );
  }

  if (mode === 'harbours') {
    const turn = Number(setup.turn ?? 0);
    const face = faceSun(turn);
    const rad = (turn * Math.PI) / 180;
    const museum = [
      240 - 60 * Math.cos(rad),
      130 - 20 * Math.sin(rad),
    ] as const;
    const other = [240 + 60 * Math.cos(rad), 130 + 20 * Math.sin(rad)] as const;
    return (
      <Room>
        <Sun x={50} y={130} r={22} />
        <circle
          cx="240"
          cy="130"
          r="70"
          fill="#1e3a5f"
          stroke={ink}
          strokeWidth="3"
        />
        <path d="M240 60A70 70 0 0 0 240 200z" fill="#3fa7d6" />
        <circle
          cx={museum[0]}
          cy={museum[1]}
          r="9"
          fill="#e63946"
          stroke="#fff"
          strokeWidth="2"
        />
        <circle
          cx={other[0]}
          cy={other[1]}
          r="9"
          fill="#2a9d8f"
          stroke="#fff"
          strokeWidth="2"
        />
        <Label x={400} y={70} size={13} fill="#fff">
          {`Museum: ${face > 0 ? 'day' : 'night'}`}
        </Label>
        <Label x={400} y={95} size={13} fill="#fff">
          {`Other harbour: ${face > 0 ? 'night' : 'day'}`}
        </Label>
        <circle cx="420" cy="190" r="16" fill="#e5e7eb" />
        <Label x={420} y={230} size={12} fill="#fff">
          Moon
        </Label>
      </Room>
    );
  }

  // The letter desk: our window and their picture side by side.
  return (
    <Room dark={false}>
      <rect
        x="40"
        y="40"
        width="180"
        height="140"
        rx="8"
        fill={night}
        stroke={ink}
        strokeWidth="4"
      />
      {list(6).map((i) => (
        <circle
          key={i}
          cx={60 + i * 28}
          cy={60 + (i % 3) * 30}
          r="3"
          fill="#fff"
        />
      ))}
      <rect
        x="260"
        y="40"
        width="180"
        height="140"
        rx="8"
        fill={day}
        stroke={ink}
        strokeWidth="4"
      />
      <Sun x={400} y={80} r={18} />
      <Label x={130} y={205}>
        Our window
      </Label>
      <Label x={350} y={205}>
        Their picture
      </Label>
    </Room>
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

/** A small world on a table: lamps glow, mirrors shine and the globe can turn. */
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const tested = wasTested(outcome);
  const { mode, goal } = level;
  const table = box([0, -0.1, 0], [3.4, 0.1, 2], '#5a3a20');
  if (mode === 'sources') {
    const things = items(goal.items);
    return {
      solids: [
        table,
        ...things.map((id, i) => {
          const x = -1.25 + i * 0.5;
          return MAKES_LIGHT.has(id)
            ? ball([x, 0.2, 0], 0.18, id === 'lava' ? '#f97316' : glow, {
                glow: 1,
              })
            : box([x, 0.2, 0], [0.3, 0.3, 0.05], '#c8d3de', { metal: true });
        }),
      ],
      focus: [0, 0.2, 0],
      distance: 3.2,
      sky: night,
    };
  }
  if (mode === 'jobs') {
    const power = (value: unknown) =>
      value === 'high' ? 1 : value === 'low' ? 0.35 : 0;
    return {
      solids: [
        table,
        box([-0.8, 0.0, 0], [1.2, 0.04, 1.2], '#2f7d4f'),
        ball([-0.8, 0.6, 0], 0.12, glow, { glow: power(setup.pitch) }),
        {
          shape: 'cylinder',
          at: [0.8, 0.25, 0],
          size: [0.5, 1.2, 0.5],
          color: '#d8dee9',
          turn: [0, 0, 90],
        },
        ball([0.8, 0.6, 0], 0.08, glow, { glow: power(setup.cabin) }),
      ],
      focus: [0, 0.3, 0],
      distance: 3.2,
      sky: night,
    };
  }
  if (mode === 'candle') {
    return {
      solids: [
        table,
        box([0.6, 0.45, -0.3], [1, 0.9, 0.04], '#c8d3de', { metal: true }),
        {
          shape: 'cylinder',
          at: [-0.2, 0.15, 0.1],
          size: [0.12, 0.3, 0.12],
          color: '#f8f1e5',
        },
        {
          shape: 'cone',
          at: [-0.2, 0.38, 0.1],
          size: [0.1, 0.16, 0.1],
          color: '#f59e0b',
          glow: 1,
        },
        ball([-0.9, 0.12, 0.3], 0.14, '#f4a261'),
      ],
      focus: [0, 0.3, 0],
      distance: 2.8,
      sky: night,
    };
  }
  if (mode === 'bright') {
    return {
      solids: [
        table,
        ...items(goal.items).map((id, i) =>
          ball([-1.2 + i * 0.8, 0.3, 0], BRIGHT[id] ? 0.22 : 0.1, glow, {
            glow: BRIGHT[id] ? 1 : 0.3,
          }),
        ),
      ],
      focus: [0, 0.3, 0],
      distance: 3.2,
      sky: night,
    };
  }
  if (mode === 'corner') {
    const on = setup.lamp === 'on';
    const open = setup.shutter === 'open';
    const goes = mirrorSends(String(setup.tilt));
    const beam: Solid[] = [];
    if (on)
      beam.push(
        box(
          [open ? -0.45 : -0.9, 0.15, 0],
          [open ? 1.5 : 0.6, 0.03, 0.03],
          glow,
          { glow: 1, clear: 0.5 },
        ),
      );
    if (on && open && tested && goes !== 'back')
      beam.push(
        box(
          [0.3, 0.15, goes === 'north' ? -0.4 : 0.4],
          [0.03, 0.03, 0.8],
          glow,
          { glow: 1, clear: 0.5 },
        ),
      );
    return {
      solids: [
        table,
        box([-1.3, 0.15, 0], [0.3, 0.25, 0.25], on ? glow : '#6b7280', {
          glow: on ? 0.8 : 0,
        }),
        ...(open ? [] : [box([-0.6, 0.15, 0], [0.04, 0.35, 0.35], '#475569')]),
        box([0.3, 0.15, 0], [0.5, 0.35, 0.04], '#e5edf3', {
          metal: true,
          turn: [goes === 'north' ? -45 : goes === 'south' ? 45 : 0, 0],
        }),
        box(
          [0.3, 0.02, goal.target === 'north' ? -0.8 : 0.8],
          [0.3, 0.02, 0.3],
          glow,
          {
            glow: on && open && tested && goes === goal.target ? 1 : 0,
          },
        ),
        ...beam,
      ],
      focus: [0, 0.1, 0],
      distance: 3,
      sky: night,
    };
  }
  if (mode === 'cave') {
    const light =
      setup.colours === 'bright' ? 1 : setup.colours === 'dim' ? 0.4 : 0;
    return {
      solids: [
        table,
        ball([0, 0.4, -0.6], 1.4, '#0b1020'),
        box([0, 0.12, 0.3], [0.7, 0.04, 0.5], '#ffffff'),
        box([-0.15, 0.15, 0.3], [0.25, 0.02, 0.2], '#e63946'),
        box([0.15, 0.15, 0.3], [0.25, 0.02, 0.2], '#2a9d8f'),
        ball([-0.6, 0.5, 0.3], 0.08, glow, { glow: light }),
      ],
      focus: [0, 0.2, 0.3],
      distance: 2.6,
      sky: night,
    };
  }
  if (mode === 'studio' || mode === 'harbours') {
    const sunLeft = mode === 'harbours' || goal.sun === 'left';
    const turn = mode === 'harbours' ? Number(setup.turn ?? 0) : 0;
    const rad = (turn * Math.PI) / 180;
    return {
      solids: [
        table,
        ball([sunLeft ? -1.3 : 1.3, 0.5, 0], 0.3, '#f4b740', { glow: 0.9 }),
        ball([0.2, 0.5, 0], 0.5, '#3fa7d6'),
        ball(
          [0.2 - 0.5 * Math.cos(rad), 0.5, 0.5 * Math.sin(rad)],
          0.06,
          '#e63946',
        ),
        ball(
          [0.2 + 0.5 * Math.cos(rad), 0.5, -0.5 * Math.sin(rad)],
          0.06,
          '#2a9d8f',
        ),
        ...(mode === 'harbours'
          ? [ball([1.2, 0.8, -0.4], 0.12, '#e5e7eb')]
          : []),
      ],
      focus: [0, 0.5, 0],
      distance: 3.2,
      sky: night,
    };
  }
  return {
    solids: [
      table,
      box([-0.7, 0.5, 0], [1, 0.8, 0.04], night),
      box([0.7, 0.5, 0], [1, 0.8, 0.04], day),
      ball([1, 0.75, 0.05], 0.08, '#f4b740', { glow: 0.8 }),
    ],
    focus: [0, 0.5, 0],
    distance: 2.8,
    sky: '#fdf3e1',
  };
}
