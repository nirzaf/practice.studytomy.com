import { items } from '@/lib/games/level';
import {
  PLANETS,
  PLANET_COLOURS,
  PLANET_NAMES,
  gatesOf,
  isDay,
  shadowCm,
} from '@/lib/games/skykeepers';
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

const space = '#0f1f3a';
const sunColour = '#ffb703';

function Stars() {
  return (
    <>
      <rect width="480" height="260" fill={space} />
      {scatter(40, 0, 0, 480, 260).map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i % 5 ? 1 : 1.8}
          fill="#fff"
          opacity="0.7"
        />
      ))}
    </>
  );
}

function Earth({
  x,
  y,
  r,
  turn = 0,
  pin = true,
}: {
  x: number;
  y: number;
  r: number;
  turn?: number;
  pin?: boolean;
}) {
  const angle = ((180 + turn) * Math.PI) / 180;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#3a7bd5" />
      <path
        d={`M${x - r * 0.4} ${y - r * 0.5}q${r * 0.5} ${r * 0.2} ${r * 0.3} ${r * 0.7}t${r * 0.4} ${r * 0.3}`}
        fill="none"
        stroke="#3f9b57"
        strokeWidth={r * 0.35}
        strokeLinecap="round"
      />
      {/* The night side faces away from sunlight, which comes from the left. */}
      <path
        d={`M${x} ${y - r}a${r} ${r} 0 0 1 0 ${r * 2}z`}
        fill="#06122a"
        opacity="0.6"
      />
      {pin && (
        <g>
          <line
            x1={x}
            y1={y}
            x2={x + Math.cos(angle) * r * 1.25}
            y2={y + Math.sin(angle) * r * 1.25}
            stroke="#fff"
            strokeWidth="3"
          />
          <circle
            cx={x + Math.cos(angle) * r * 1.25}
            cy={y + Math.sin(angle) * r * 1.25}
            r="7"
            fill="#e8772e"
            stroke="#fff"
            strokeWidth="2"
          />
        </g>
      )}
    </g>
  );
}

function Rays({ x1, y = 130 }: { x1: number; y?: number }) {
  return (
    <>
      {[-60, -20, 20, 60].map((dy) => (
        <Arrow
          key={dy}
          from={[40, y + dy]}
          to={[x1, y + dy]}
          color="#ffd166"
          dashed
        />
      ))}
    </>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const { mode, goal } = level;

  if (mode === 'roles') {
    const reflects = setup.light === 'reflects';
    return (
      <>
        <Stars />
        <circle cx="80" cy="130" r="56" fill={sunColour} />
        <circle cx="300" cy="140" r="34" fill="#3a7bd5" />
        <circle
          cx="400"
          cy="90"
          r="14"
          fill={reflects ? '#d9d9d9' : '#f8f1c0'}
        />
        <ellipse
          cx="300"
          cy="140"
          rx="100"
          ry="58"
          fill="none"
          stroke="#8fa3b0"
          strokeDasharray="5 6"
        />
        {reflects && (
          <Arrow from={[140, 110]} to={[384, 92]} color="#ffd166" dashed />
        )}
        {[
          ['sun', 80, 210],
          ['earth', 300, 198],
          ['moon', 400, 70],
        ].map(([body, x, y]) => (
          <Label
            key={String(body)}
            x={Number(x)}
            y={Number(y)}
            size={14}
            fill="#fff"
          >
            {`${body === 'sun' ? 'Sun' : body === 'earth' ? 'Earth' : 'Moon'}${setup.star === body ? ' · star' : ''}`}
          </Label>
        ))}
        <Label x={240} y={30} size={14} fill="#fff">
          Not to scale
        </Label>
      </>
    );
  }

  if (mode === 'gates') {
    const gaps = items(goal.gaps).map(Number);
    const chosen: Record<number, string> = {
      [gaps[0]]: String(setup.g1),
      [gaps[1]]: String(setup.g2),
    };
    const right = tested ? gatesOf(goal) : [];
    return (
      <>
        <Stars />
        <circle cx="-40" cy="130" r="80" fill={sunColour} />
        {PLANETS.map((planet, i) => {
          const x = 62 + i * 52;
          const place = i + 1;
          const shown = gaps.includes(place) ? chosen[place] : planet;
          const wrong =
            tested &&
            gaps.includes(place) &&
            shown !== right[gaps.indexOf(place)];
          return (
            <g key={planet}>
              <circle
                cx={x}
                cy={130}
                r={i < 4 ? 10 : 18}
                fill={PLANET_COLOURS[shown]}
                stroke={
                  gaps.includes(place)
                    ? wrong
                      ? '#ff6b6b'
                      : '#ffd166'
                    : 'none'
                }
                strokeWidth="3"
              />
              {shown === 'saturn' && (
                <ellipse
                  cx={x}
                  cy={130}
                  rx="27"
                  ry="6"
                  fill="none"
                  stroke="#e3c98b"
                  strokeWidth="3"
                />
              )}
              <Label x={x} y={175} size={11} fill="#fff">
                {String(place)}
              </Label>
              <Label x={x} y={192} size={10} fill="#fff">
                {PLANET_NAMES[shown]}
              </Label>
            </g>
          );
        })}
        <line
          x1="242"
          y1="70"
          x2="242"
          y2="200"
          stroke="#8fa3b0"
          strokeDasharray="4 4"
        />
        <Label x={140} y={60} size={13} fill="#fff">
          Inner: small, rocky
        </Label>
        <Label x={350} y={60} size={13} fill="#fff">
          Outer: giants
        </Label>
        <Label x={240} y={240} size={13} fill="#fff">
          Distances and sizes not to scale
        </Label>
      </>
    );
  }

  if (mode === 'clocks') {
    const labels: Record<string, string> = {
      day: '24 hours',
      month: '27–28 days',
      year: '365 days',
    };
    return (
      <>
        <Stars />
        <g transform="translate(90 120)">
          <circle r="40" fill="#3a7bd5" />
          <path
            d="M-56 -30a64 64 0 0 1 100 -12"
            fill="none"
            stroke="#fff"
            strokeWidth="3"
          />
          <Label x={0} y={80} size={14} fill="#fff">
            Spin
          </Label>
          <Label x={0} y={100} size={14} fill="#ffd166">
            {labels[String(setup.spin)]}
          </Label>
        </g>
        <g transform="translate(250 120)">
          <circle r="16" fill={sunColour} />
          <ellipse
            rx="64"
            ry="38"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeDasharray="5 5"
          />
          <circle cx="64" r="8" fill="#3a7bd5" />
          <Label x={0} y={80} size={14} fill="#fff">
            Earth’s orbit
          </Label>
          <Label x={0} y={100} size={14} fill="#ffd166">
            {labels[String(setup.orbit)]}
          </Label>
        </g>
        <g transform="translate(400 120)">
          <circle r="14" fill="#3a7bd5" />
          <circle
            r="34"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <circle cx="34" r="6" fill="#d9d9d9" />
          <Label x={0} y={80} size={14} fill="#fff">
            Moon’s orbit
          </Label>
          <Label x={0} y={100} size={14} fill="#ffd166">
            {labels[String(setup.moon)]}
          </Label>
        </g>
        <Label x={240} y={30} size={13} fill="#fff">
          Time compressed, not real time
        </Label>
      </>
    );
  }

  if (mode === 'moons') {
    const hostX: Record<string, number> = {
      earth: 80,
      mars: 220,
      jupiter: 380,
    };
    return (
      <>
        <Stars />
        <circle cx="80" cy="130" r="22" fill="#3a7bd5" />
        <circle cx="120" cy="100" r="6" fill="#d9d9d9" />
        <circle cx="220" cy="130" r="16" fill="#c1440e" />
        <circle cx="380" cy="130" r="44" fill="#d8a36b" />
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x="336"
            y={116 + i * 10}
            width="88"
            height="4"
            fill="#b07a43"
            opacity="0.6"
          />
        ))}
        {['io', 'europa', 'ganymede', 'callisto'].map((m, i) => (
          <g key={m}>
            <circle
              cx={318 + i * 40}
              cy={206}
              r={m === 'ganymede' ? 9 : m === 'callisto' ? 8 : 6}
              fill={setup.largest === m ? '#ffd166' : '#bfbfbf'}
            />
            <Label x={318 + i * 40} y={230} size={11} fill="#fff">
              {m[0].toUpperCase() + m.slice(1)}
            </Label>
          </g>
        ))}
        <circle
          cx={hostX[String(setup.phobos)] + 30}
          cy={92}
          r="5"
          fill="#9b8f80"
        />
        <Label
          x={hostX[String(setup.phobos)] + 30}
          y={80}
          size={11}
          fill="#fff"
        >
          Phobos
        </Label>
        <circle
          cx={hostX[String(setup.ganymede)] - 30}
          cy={86}
          r="7"
          fill="#bfbfbf"
        />
        <Label
          x={hostX[String(setup.ganymede)] - 30}
          y={74}
          size={11}
          fill="#fff"
        >
          Ganymede
        </Label>
        {['Earth', 'Mars', 'Jupiter'].map((name, i) => (
          <Label
            key={name}
            x={[80, 220, 380][i]}
            y={i === 2 ? 190 : 172}
            size={13}
            fill="#fff"
          >
            {name}
          </Label>
        ))}
      </>
    );
  }

  if (mode === 'daynight' || mode === 'broadcast') {
    const angle = Number(goal.start ?? 0) + Number(setup.turn);
    return (
      <>
        <Stars />
        <Rays x1={200} />
        <circle cx="0" cy="130" r="40" fill={sunColour} />
        <Earth x={300} y={130} r={70} turn={angle} />
        <Label x={300} y={236} size={16} fill="#fff">
          {isDay(angle) ? 'Home pin: DAY' : 'Home pin: NIGHT'}
        </Label>
        {mode === 'broadcast' && (
          <>
            <circle
              cx={setup.moon === 'earth' ? 410 : 120}
              cy={setup.moon === 'earth' ? 60 : 40}
              r="12"
              fill="#d9d9d9"
            />
            <Lines
              x={120}
              y={225}
              text={
                setup.count === 'dated'
                  ? 'Jupiter: 79 moons (old count)'
                  : 'Jupiter always has 79 moons'
              }
              size={12}
              width={22}
              fill="#fff"
            />
          </>
        )}
      </>
    );
  }

  if (mode === 'shadow') {
    const height = Number(setup.height);
    const angle = Number(setup.angle);
    const length = shadowCm(height, angle);
    const scale = 4;
    const baseX = 150;
    const groundY = 210;
    const lampD = 120;
    const rad = (angle * Math.PI) / 180;
    const lamp: [number, number] = [
      baseX - Math.cos(rad) * lampD * 1.4,
      groundY - Math.sin(rad) * lampD * 1.4,
    ];
    const tip = baseX + Math.min(320, length * scale);
    return (
      <>
        <rect width="480" height="260" fill="#f2efe6" />
        <rect y={groundY} width="480" height="50" fill="#d9cbb3" />
        {list(9).map((i) => (
          <g key={i}>
            <line
              x1={baseX + i * 40}
              y1={groundY}
              x2={baseX + i * 40}
              y2={groundY + 10}
              stroke={ink}
            />
            <Label x={baseX + i * 40} y={groundY + 26} size={11}>
              {String(i * 10)}
            </Label>
          </g>
        ))}
        <path
          d={`M${baseX} ${groundY}L${tip} ${groundY}L${baseX} ${groundY - 4}z`}
          fill="#33475a"
          opacity="0.8"
        />
        <rect
          x={baseX - 4}
          y={groundY - height * scale}
          width="8"
          height={height * scale}
          fill="#8a5a2b"
        />
        <line
          x1={lamp[0]}
          y1={lamp[1]}
          x2={tip}
          y2={groundY}
          stroke="#ffd166"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <circle cx={lamp[0]} cy={lamp[1]} r="12" fill="#ffd166" stroke={ink} />
        <Label
          x={340}
          y={40}
          size={15}
        >{`Lamp ${angle}° · post ${height} cm`}</Label>
        <Label x={340} y={64} size={15}>
          {tested ? `Shadow: ${length} cm` : 'Shadow length: ?'}
        </Label>
        <Label
          x={340}
          y={88}
          size={13}
        >{`Goal: about ${goal.target} cm`}</Label>
        {length * scale > 320 && (
          <Label x={440} y={200} size={12}>
            → longer
          </Label>
        )}
      </>
    );
  }

  if (mode === 'sundial') {
    const dir: Record<string, [number, number]> = {
      west: [-1, 0],
      east: [1, 0],
      north: [0, -1],
      south: [0, 1],
      long: [-1.6, 0],
    };
    const morning = dir[String(setup.morning)];
    const midday = dir[String(setup.midday)];
    return (
      <>
        <rect width="480" height="260" fill="#cfe8f3" />
        <ellipse
          cx="240"
          cy="140"
          rx="110"
          ry="70"
          fill="#fff"
          stroke="#8fa3b0"
          strokeWidth="3"
        />
        <circle cx="240" cy="140" r="6" fill="#8a5a2b" />
        <line
          x1="240"
          y1="140"
          x2={240 + morning[0] * 90}
          y2={140 + morning[1] * 52}
          stroke="#33475a"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.7"
        />
        <line
          x1="240"
          y1="140"
          x2={240 + midday[0] * 45}
          y2={140 + midday[1] * 30}
          stroke="#b54708"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.8"
        />
        <Label x={240} y={56} size={13}>
          N
        </Label>
        <Label x={240} y={230} size={13}>
          S
        </Label>
        <Label x={116} y={144} size={13}>
          W
        </Label>
        <Label x={364} y={144} size={13}>
          E
        </Label>
        <circle cx="430" cy="60" r="20" fill={sunColour} />
        <Label x={430} y={100} size={12}>
          Morning Sun: east
        </Label>
        <Label x={90} y={30} size={13}>
          Grey: morning · Orange: midday
        </Label>
        <Label x={240} y={252} size={12}>
          Simplified model, not a precise clock
        </Label>
      </>
    );
  }

  // The archive of two models.
  const centre = (body: string) =>
    body === 'sun' ? sunColour : body === 'earth' ? '#3a7bd5' : '#d9d9d9';
  return (
    <>
      <Stars />
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${120 + i * 240} 120)`}>
          <circle r="22" fill={centre(String(i ? setup.modern : setup.old))} />
          {[40, 60, 80].map((r) => (
            <circle
              key={r}
              r={r}
              fill="none"
              stroke="#8fa3b0"
              strokeDasharray="4 5"
            />
          ))}
          <Label x={0} y={120} size={13} fill="#fff">
            {i ? 'Modern model' : 'Ptolemy’s model'}
          </Label>
        </g>
      ))}
      {setup.evidence === 'jupiter' && (
        <g transform="translate(240 30)">
          <circle r="10" fill="#d8a36b" />
          {[-34, -22, 20, 30].map((x) => (
            <circle key={x} cx={x} r="2.5" fill="#fff" />
          ))}
        </g>
      )}
    </>
  );
}

const sphere = (
  at: Solid['at'],
  d: number,
  color: string,
  glow = 0,
): Solid => ({
  shape: 'sphere',
  at,
  size: [d, d, d],
  color,
  glow,
});

/** Space models are schematic: sizes and distances are not to scale. */
export function model({ level, setup }: ModelProps): Model3D {
  const { mode, goal } = level;
  const sky = '#0f1f3a';
  if (mode === 'gates') {
    const gaps = items(goal.gaps).map(Number);
    return {
      solids: [
        sphere([-2.4, 0, 0], 1.2, sunColour, 0.8),
        ...PLANETS.map((planet, i) => {
          const place = i + 1;
          const shown = gaps.includes(place)
            ? String(gaps[0] === place ? setup.g1 : setup.g2)
            : planet;
          return sphere(
            [-1.4 + i * 0.6, 0, 0],
            i < 4 ? 0.18 : 0.38,
            PLANET_COLOURS[shown],
          );
        }),
      ],
      focus: [0, 0, 0],
      distance: 5,
      sky,
    };
  }
  if (mode === 'daynight' || mode === 'broadcast') {
    const angle =
      ((Number(goal.start ?? 0) + Number(setup.turn) + 180) * Math.PI) / 180;
    return {
      solids: [
        sphere([-3, 0, 0], 1, sunColour, 0.8),
        sphere([0.6, 0, 0], 1.6, '#3a7bd5'),
        sphere(
          [0.6 + Math.cos(angle) * 0.85, 0, -Math.sin(angle) * 0.85],
          0.18,
          '#e8772e',
          0.3,
        ),
        ...(mode === 'broadcast'
          ? [
              sphere(
                setup.moon === 'earth' ? [1.9, 0.5, 0.6] : [-2, 1, 0.8],
                0.35,
                '#d9d9d9',
              ),
            ]
          : []),
      ],
      focus: [0, 0, 0],
      distance: 5,
      sky,
    };
  }
  if (mode === 'shadow') {
    const height = Number(setup.height) / 20;
    const rad = (Number(setup.angle) * Math.PI) / 180;
    const length = shadowCm(Number(setup.height), Number(setup.angle)) / 20;
    return {
      solids: [
        {
          shape: 'box',
          at: [0.5, -0.05, 0],
          size: [5, 0.1, 2],
          color: '#d9cbb3',
        },
        {
          shape: 'cylinder',
          at: [-0.8, height / 2, 0],
          size: [0.1, height, 0.1],
          color: '#8a5a2b',
        },
        {
          shape: 'box',
          at: [-0.8 + Math.min(length, 4) / 2, 0.005, 0],
          size: [Math.min(length, 4), 0.01, 0.12],
          color: '#33475a',
        },
        sphere(
          [-0.8 - Math.cos(rad) * 1.8, Math.sin(rad) * 1.8, 0],
          0.25,
          '#ffd166',
          0.8,
        ),
      ],
      focus: [0.2, 0.5, 0],
      distance: 4,
      sky: '#f2efe6',
    };
  }
  if (mode === 'sundial') {
    const shadowOf = (d: string, length: number): Solid => {
      const turn =
        { west: 0, east: 180, north: 90, south: 270, long: 0 }[d] ?? 0;
      const rad = (turn * Math.PI) / 180;
      return {
        shape: 'box',
        at: [
          (-Math.cos(rad) * length) / 2,
          0.06,
          (-Math.sin(rad) * length) / 2,
        ],
        size: [length, 0.01, 0.08],
        color: '#33475a',
        turn: [-turn, 0],
      };
    };
    return {
      solids: [
        {
          shape: 'cylinder',
          at: [0, 0, 0],
          size: [2.2, 0.1, 2.2],
          color: '#ffffff',
        },
        {
          shape: 'cylinder',
          at: [0, 0.35, 0],
          size: [0.05, 0.7, 0.05],
          color: '#8a5a2b',
        },
        shadowOf(String(setup.morning), 0.9),
        shadowOf(String(setup.midday), setup.midday === 'long' ? 1.1 : 0.4),
        sphere([2.5, 1.2, 0], 0.4, sunColour, 0.8),
      ],
      focus: [0, 0.2, 0],
      distance: 3.6,
      sky: '#cfe8f3',
    };
  }
  if (mode === 'moons') {
    const hostX: Record<string, number> = {
      earth: -1.8,
      mars: -0.3,
      jupiter: 1.6,
    };
    return {
      solids: [
        sphere([-1.8, 0, 0], 0.45, '#3a7bd5'),
        sphere([-1.4, 0.3, 0.3], 0.12, '#d9d9d9'),
        sphere([-0.3, 0, 0], 0.3, '#c1440e'),
        sphere([1.6, 0, 0], 1, '#d8a36b'),
        sphere([hostX[String(setup.phobos)] + 0.4, 0.3, -0.2], 0.08, '#9b8f80'),
        sphere(
          [hostX[String(setup.ganymede)] - 0.6, 0.4, 0.3],
          0.16,
          '#bfbfbf',
        ),
      ],
      focus: [0, 0, 0],
      distance: 4.5,
      sky,
    };
  }
  // Roles, clocks and the archive share a Sun, Earth and Moon.
  const centre = mode === 'models' ? String(setup.old) : 'sun';
  return {
    solids: [
      sphere(
        [-1.6, 0, 0],
        1.1,
        centre === 'sun' ? sunColour : '#3a7bd5',
        centre === 'sun' ? 0.8 : 0,
      ),
      sphere([0.9, 0, 0], 0.5, '#3a7bd5'),
      sphere(
        [1.6, 0.25, 0.3],
        0.16,
        setup.light === 'own' ? '#f8f1c0' : '#d9d9d9',
        setup.light === 'own' ? 0.6 : 0,
      ),
      {
        shape: 'cylinder',
        at: [0.9, -0.02, 0],
        size: [1.6, 0.01, 1.6],
        color: '#8fa3b0',
        clear: 0.6,
      },
    ],
    focus: [0, 0, 0],
    distance: 4.4,
    sky,
  };
}
