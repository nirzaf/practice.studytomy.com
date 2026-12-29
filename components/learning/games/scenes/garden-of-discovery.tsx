import {
  KEYS,
  LEAF_NAMES,
  SURVEY,
  SURVEY_COLOURS,
  keyResult,
} from '@/lib/games/garden-of-discovery';
import type { Model3D, Solid } from '@/lib/three-d/model';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

const sky = '#dff3e4';
const soil = '#8a5a2b';
const leafGreen = '#3f9b57';

function Garden() {
  return (
    <>
      <rect width="480" height="260" fill={sky} />
      <rect y="190" width="480" height="70" fill={soil} />
      <rect y="186" width="480" height="8" fill="#5a8f3a" />
    </>
  );
}

const leafLooks: Readonly<
  Record<
    string,
    { fill: string; edge: string; spots?: string; holes?: boolean }
  >
> = {
  croton: { fill: '#c9b020', edge: 'smooth', spots: '#3f9b57' },
  holly: { fill: '#1f5f3a', edge: 'prickly' },
  olive: { fill: '#7fa36b', edge: 'smooth' },
  nettle: { fill: '#4f9a4a', edge: 'prickly' },
  coleus: { fill: '#c2185b', edge: 'smooth', spots: '#7ed957' },
  caladium: { fill: '#f48fb1', edge: 'smooth', spots: '#ffffff' },
  monstera: { fill: '#2e7d32', edge: 'smooth', holes: true },
  banana: { fill: '#66bb6a', edge: 'smooth' },
};

function Leaf({
  kind,
  x,
  y,
  scale = 1,
}: {
  kind: string;
  x: number;
  y: number;
  scale?: number;
}) {
  const look = leafLooks[kind];
  const edge =
    look.edge === 'prickly'
      ? 'M0 -60l10 12l12 -4l2 16l14 4l-8 14l10 12l-14 6l2 16l-14 0l-8 14l-6 -14l-14 0l2 -16l-14 -6l10 -12l-8 -14l14 -4l2 -16l12 4z'
      : 'M0 -62C40 -40 40 30 0 62C-40 30 -40 -40 0 -62z';
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d={edge} fill={look.fill} stroke={ink} strokeWidth="2" />
      {look.spots && (
        <path
          d="M0 -50C20 -20 20 20 0 50C-20 20 -20 -20 0 -50z"
          fill={look.spots}
          opacity="0.7"
        />
      )}
      {look.holes && (
        <>
          <ellipse cx="-14" cy="-10" rx="6" ry="10" fill={sky} />
          <ellipse cx="14" cy="14" rx="6" ry="10" fill={sky} />
        </>
      )}
      <path
        d="M0 -56V56M0 -20l-16 -12M0 0l16 -12M0 20l-16 -12"
        stroke="#173b22"
        strokeWidth="2"
        fill="none"
      />
    </g>
  );
}

function Flower({
  x,
  y,
  petals,
  colour,
  r = 14,
}: {
  x: number;
  y: number;
  petals: number;
  colour: string;
  r?: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {list(petals).map((i) => {
        const a = (i / petals) * Math.PI * 2;
        return (
          <ellipse
            key={i}
            cx={Math.cos(a) * r}
            cy={Math.sin(a) * r}
            rx={r * 0.7}
            ry={r * 0.45}
            transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * r} ${Math.sin(a) * r})`}
            fill={colour}
            stroke={ink}
            strokeWidth="1"
          />
        );
      })}
      <circle r={r * 0.45} fill="#ffd166" stroke={ink} strokeWidth="1" />
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const { mode, goal } = level;

  if (mode === 'parts') {
    const rootY =
      setup.roots === 'under' ? 210 : setup.roots === 'top' ? 170 : 90;
    return (
      <>
        <Garden />
        <path
          d={`M240 186V${setup.stem === 'hold' ? 70 : 150}`}
          stroke={leafGreen}
          strokeWidth="8"
        />
        {setup.stem !== 'hold' && (
          <path
            d="M240 150q40 20 80 30"
            stroke={leafGreen}
            strokeWidth="8"
            fill="none"
          />
        )}
        {[
          [-1, 120],
          [1, 100],
        ].map(([side, y]) => (
          <ellipse
            key={y}
            cx={240 + Number(side) * 34}
            cy={Number(y)}
            rx="30"
            ry="14"
            fill={leafGreen}
            stroke={ink}
            transform={`rotate(${Number(side) * -20} ${240 + Number(side) * 34} ${y})`}
          />
        ))}
        {goal.plant === 'rose' ? (
          <Flower x={240} y={62} petals={5} colour="#e63946" />
        ) : (
          <Flower x={240} y={62} petals={8} colour="#ffb3c6" />
        )}
        <path
          d={`M240 ${rootY}l-30 30M240 ${rootY}l30 30M240 ${rootY}v36`}
          stroke="#d9a441"
          strokeWidth="4"
          fill="none"
        />
        {tested && setup.leaves === 'light' && (
          <path
            d="M60 30L200 100M80 20L230 90"
            stroke="#f2a900"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
        )}
        <circle cx="50" cy="40" r="22" fill="#ffd166" />
        <Label x={380} y={60} size={14}>
          {goal.plant === 'rose' ? 'Rose' : 'Flower'}
        </Label>
        <Label x={380} y={226} size={13} fill="#fff">
          Soil
        </Label>
      </>
    );
  }

  if (mode === 'key') {
    const k = KEYS[String(goal.key)];
    const result = keyResult(
      String(goal.key),
      String(setup.a1),
      String(setup.a2),
    );
    return (
      <>
        <rect width="480" height="260" fill="#f2efe6" />
        <Leaf kind={String(goal.leaf)} x={80} y={130} />
        <Label x={80} y={220} size={13}>
          Leaf to name
        </Label>
        <rect
          x="170"
          y="20"
          width="290"
          height="40"
          rx="8"
          fill="#fff"
          stroke={ink}
        />
        <Lines x={315} y={44} text={k.first} size={13} width={34} />
        <path d="M250 60L210 100M380 60L420 100" stroke={ink} strokeWidth="2" />
        <Label x={222} y={80} size={12}>
          Yes
        </Label>
        <Label x={410} y={80} size={12}>
          No
        </Label>
        {(['yes', 'no'] as const).map((side, i) => (
          <g key={side} transform={`translate(${170 + i * 150} 100)`}>
            <rect
              width="140"
              height="48"
              rx="8"
              fill={setup.a1 === side ? '#fff0e8' : '#fff'}
              stroke={setup.a1 === side ? '#b54708' : ink}
              strokeWidth={setup.a1 === side ? 3 : 1}
            />
            <Lines x={70} y={20} text={k[side].ask} size={11} width={22} />
            <Label
              x={36}
              y={176 - 100 + 2}
              size={11}
            >{`Yes: ${LEAF_NAMES[k[side].yes]}`}</Label>
            <Label
              x={104}
              y={176 - 100 + 2}
              size={11}
            >{`No: ${LEAF_NAMES[k[side].no]}`}</Label>
          </g>
        ))}
        <Label
          x={315}
          y={220}
          size={15}
        >{`Your path leads to: ${LEAF_NAMES[result]}`}</Label>
      </>
    );
  }

  if (mode === 'roots') {
    return (
      <>
        <Garden />
        <path d="M240 186V90" stroke={leafGreen} strokeWidth="8" />
        <ellipse cx="210" cy="110" rx="30" ry="12" fill={leafGreen} />
        <ellipse cx="270" cy="96" rx="30" ry="12" fill={leafGreen} />
        <path
          d="M240 190l-40 40M240 190l40 40M240 190v50M220 210l-30 10M260 210l30 10"
          stroke="#d9a441"
          strokeWidth="4"
        />
        {[60, 100, 140].map((y) => (
          <path
            key={y}
            d={`M20 ${y}q30 -10 60 0t60 0`}
            stroke="#8fa3b0"
            strokeWidth="3"
            fill="none"
          />
        ))}
        {list(8).map((i) => (
          <circle
            key={i}
            cx={180 + i * 16}
            cy={236 + (i % 2) * 8}
            r="3"
            fill="#7ec8e3"
          />
        ))}
        <Label x={90} y={176} size={13}>
          Windy!
        </Label>
        <Label x={380} y={226} size={13} fill="#fff">
          Wet soil
        </Label>
      </>
    );
  }

  if (mode === 'petals') {
    return (
      <>
        <rect width="480" height="260" fill="#f6e7ee" />
        <Flower
          x={110}
          y={110}
          petals={Number(goal.petals)}
          colour="#ffb3c6"
          r={32}
        />
        <Label x={110} y={200} size={15}>{`You counted: ${setup.count}`}</Label>
        {[
          ['daisy', 16, '#ffffff'],
          ['daffodil', 6, '#ffe066'],
          ['five', 5, '#ffd166'],
        ].map(([id, n, c], i) => (
          <g key={String(id)}>
            <Flower
              x={270 + i * 80}
              y={110}
              petals={Number(n)}
              colour={String(c)}
              r={18}
            />
            {setup.similar === id && (
              <circle
                cx={270 + i * 80}
                cy={110}
                r="38"
                fill="none"
                stroke="#b54708"
                strokeWidth="4"
              />
            )}
          </g>
        ))}
        <Label x={350} y={200} size={13}>
          Which looks most alike?
        </Label>
      </>
    );
  }

  if (mode === 'seeds') {
    const grew = tested && setup.start === 'water';
    return (
      <>
        <Garden />
        <circle
          cx="110"
          cy="120"
          r="56"
          fill="#fff4d6"
          stroke="#c1121f"
          strokeWidth="8"
        />
        {list(5).map((i) => (
          <ellipse
            key={i}
            cx={110 + Math.cos(i * 1.26) * 18}
            cy={120 + Math.sin(i * 1.26) * 18}
            rx="5"
            ry="8"
            fill="#6b3f1d"
          />
        ))}
        <Label x={110} y={40} size={13}>
          Apple cut in half
        </Label>
        <rect x="300" y="150" width="90" height="40" fill="#b07a43" />
        {grew && (
          <>
            <path
              d="M345 190v30M345 205l-12 10M345 205l12 10"
              stroke="#d9a441"
              strokeWidth="3"
            />
            {setup.first === 'root' && (
              <path d="M345 150v-40" stroke={leafGreen} strokeWidth="5" />
            )}
            {setup.first === 'root' && (
              <ellipse cx="358" cy="112" rx="14" ry="7" fill={leafGreen} />
            )}
          </>
        )}
        <Label x={345} y={140} size={13}>
          {grew ? 'Growing!' : 'Seed in the pot'}
        </Label>
      </>
    );
  }

  if (mode === 'tree') {
    const width = Number(goal.width);
    return (
      <>
        <rect width="480" height="260" fill="#e9f1f6" />
        <ellipse
          cx="240"
          cy="120"
          rx={width * 5}
          ry={width * 3}
          fill="#c58b55"
          stroke="#6b4a32"
          strokeWidth="6"
        />
        {[0.75, 0.5, 0.25].map((f) => (
          <ellipse
            key={f}
            cx="240"
            cy="120"
            rx={width * 5 * f}
            ry={width * 3 * f}
            fill="none"
            stroke="#8a5a2b"
            strokeWidth="2"
          />
        ))}
        {setup.tool === 'tape' && (
          <g>
            <rect
              x={240 - width * 5}
              y="210"
              width={36 * 10}
              height="22"
              fill="#ffd166"
              stroke={ink}
            />
            {list(37).map((i) => (
              <line
                key={i}
                x1={240 - width * 5 + i * 10}
                y1="210"
                x2={240 - width * 5 + i * 10}
                y2={i % 5 ? 216 : 222}
                stroke={ink}
              />
            ))}
            {[0, 10, 20, 30].map((n) => (
              <Label key={n} x={240 - width * 5 + n * 10} y={248} size={11}>
                {String(n)}
              </Label>
            ))}
            <line
              x1={240 - width * 5 + Number(setup.width) * 10}
              y1="80"
              x2={240 - width * 5 + Number(setup.width) * 10}
              y2="232"
              stroke="#b54708"
              strokeWidth="3"
            />
          </g>
        )}
        {setup.tool !== 'tape' && (
          <Label x={240} y={230} size={14}>
            {setup.tool === 'scales'
              ? 'Scales measure mass'
              : 'A thermometer measures temperature'}
          </Label>
        )}
      </>
    );
  }

  if (mode === 'survey') {
    const colours = Object.keys(SURVEY);
    const ox = 70;
    const oy = 220;
    return (
      <>
        <rect width="480" height="260" fill="#fff" />
        <path
          d={`M${ox} 20V${oy}H460`}
          fill="none"
          stroke={ink}
          strokeWidth="2"
        />
        {[0, 2, 4, 6, 8, 10].map((n) => (
          <Label key={n} x={ox - 10} y={oy - n * 18 + 5} size={11} anchor="end">
            {String(n)}
          </Label>
        ))}
        {colours.map((c, i) => {
          const value = c === 'pink' ? Number(setup.pink) : SURVEY[c];
          return (
            <g key={c}>
              <rect
                x={ox + 20 + i * 76}
                y={oy - value * 18}
                width="50"
                height={value * 18}
                fill={SURVEY_COLOURS[c]}
                stroke={ink}
              />
              <Label x={ox + 45 + i * 76} y={oy + 18} size={12}>
                {c}
              </Label>
            </g>
          );
        })}
        <Label x={360} y={34} size={14}>{`Altogether: ${setup.total}`}</Label>
      </>
    );
  }

  if (mode === 'fair') {
    const second = setup.same === 'same' ? '#f4f1ea' : '#cfe8f3';
    return (
      <>
        <rect width="480" height="260" fill="#f2efe6" />
        <rect y="180" width="480" height="20" fill="#b07a43" />
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${130 + i * 220} 160)`}>
            <ellipse
              rx="70"
              ry="18"
              fill={i ? second : '#f4f1ea'}
              stroke={ink}
            />
            {setup.change !== 'nothing' && i === 0 && (
              <ellipse rx="56" ry="12" fill="#7ec8e3" opacity="0.6" />
            )}
            {list(6).map((n) => (
              <ellipse
                key={n}
                cx={-40 + n * 16}
                cy="0"
                rx="4"
                ry="3"
                fill={setup.change === 'both' && i ? '#6b3f1d' : '#d9a441'}
              />
            ))}
            {tested &&
              setup.change === 'water' &&
              i === 0 &&
              list(4).map((n) => (
                <path
                  key={n}
                  d={`M${-40 + n * 16} 0v-18`}
                  stroke={leafGreen}
                  strokeWidth="3"
                />
              ))}
            <Label x={0} y={50} size={13}>
              {i ? 'Dish B' : 'Dish A'}
            </Label>
          </g>
        ))}
        <Label x={240} y={40} size={14}>
          Do seeds need water to grow?
        </Label>
      </>
    );
  }

  if (mode === 'needs') {
    const watered = tested && setup.missing === 'water';
    return (
      <>
        <rect width="480" height="260" fill="#e3f2fd" />
        <rect
          x="360"
          y="20"
          width="100"
          height="120"
          fill="#bfe3f7"
          stroke={ink}
          strokeWidth="3"
        />
        <Label x={410} y={156} size={12}>
          Window
        </Label>
        <rect x="60" y="170" width="80" height="50" fill="#b07a43" />
        <path
          d={watered ? 'M100 170V80' : 'M100 170V130Q110 120 130 150'}
          stroke={leafGreen}
          strokeWidth="6"
          fill="none"
        />
        <rect x="240" y="170" width="80" height="50" fill="#b07a43" />
        <path
          d={
            setup.grows === 'light'
              ? 'M280 170Q300 110 350 80'
              : setup.grows === 'away'
                ? 'M280 170Q260 110 210 80'
                : 'M280 170V240'
          }
          stroke={leafGreen}
          strokeWidth="6"
          fill="none"
        />
        <Label x={100} y={240} size={12}>
          {watered ? 'Watered' : 'Dry soil'}
        </Label>
      </>
    );
  }

  return (
    <>
      <rect width="480" height="260" fill="#fff4d6" />
      <rect x="30" y="160" width="420" height="40" fill="#b07a43" />
      {[
        ['Wheat', '#d9a441', String(setup.wheat)],
        ['Olives', '#556b2f', String(setup.olives)],
        ['Carrot', '#f28c28', String(setup.carrot)],
      ].map(([name, colour, made], i) => (
        <g key={name}>
          <circle
            cx={100 + i * 140}
            cy="120"
            r="30"
            fill={colour}
            stroke={ink}
          />
          <Label x={100 + i * 140} y={70} size={14}>
            {name}
          </Label>
          <Label x={100 + i * 140} y={186} size={13} fill="#fff">
            {made}
          </Label>
        </g>
      ))}
    </>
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

/** A potted plant on a garden bed, the part of the garden most worth turning round. */
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const tested = wasTested(outcome);
  const { mode, goal } = level;
  const bed = box([0, -0.15, 0], [4, 0.3, 2.4], '#8a5a2b');
  const grass = box([0, 0.01, 0], [4, 0.02, 2.4], '#5a8f3a');
  if (mode === 'survey') {
    const colours = Object.keys(SURVEY);
    return {
      solids: [
        grass,
        ...colours.map((c, i) => {
          const value = c === 'pink' ? Number(setup.pink) : SURVEY[c];
          return box(
            [-1.6 + i * 0.8, value * 0.1, 0],
            [0.5, Math.max(0.01, value * 0.2), 0.5],
            SURVEY_COLOURS[c],
          );
        }),
      ],
      focus: [0, 0.6, 0],
      distance: 4.2,
      sky: '#ffffff',
    };
  }
  if (mode === 'tree') {
    return {
      solids: [
        grass,
        {
          shape: 'cylinder',
          at: [0, 0.3, 0],
          size: [Number(goal.width) / 20, 0.6, Number(goal.width) / 20],
          color: '#c58b55',
          turn: [0, 90],
        },
        ...(setup.tool === 'tape'
          ? [box([0, 0.02, 0.8], [1.8, 0.02, 0.12], '#ffd166')]
          : []),
      ],
      focus: [0, 0.3, 0],
      distance: 3.4,
      sky,
    };
  }
  const rootsY =
    setup.roots === 'top' ? 0.15 : setup.roots === 'leaves' ? 1.1 : -0.12;
  const grows = mode === 'needs' ? setup.grows : 'up';
  const lean = grows === 'light' ? 25 : grows === 'away' ? -25 : 0;
  return {
    solids: [
      bed,
      grass,
      {
        shape: 'cylinder',
        at: [0, 0.15, 0],
        size: [0.6, 0.3, 0.6],
        color: '#b07a43',
      },
      {
        shape: 'cylinder',
        at: [0, 0.75, 0],
        size: [0.07, 1, 0.07],
        color: '#3f9b57',
        turn: [0, 0, -lean],
      },
      {
        shape: 'sphere',
        at: [-0.25, 0.9, 0],
        size: [0.4, 0.12, 0.25],
        color: '#3f9b57',
      },
      {
        shape: 'sphere',
        at: [0.25, 1.05, 0],
        size: [0.4, 0.12, 0.25],
        color: '#3f9b57',
      },
      {
        shape: 'sphere',
        at: [0, 1.3, 0],
        size: [0.3, 0.3, 0.3],
        color: goal.plant === 'rose' ? '#e63946' : '#ffb3c6',
      },
      ...(mode === 'parts' || mode === 'roots'
        ? [
            {
              shape: 'cone' as const,
              at: [0, rootsY, 0] as const,
              size: [0.3, 0.3, 0.3] as const,
              color: '#d9a441',
              turn: [0, 180] as const,
            },
          ]
        : []),
      ...(tested && mode === 'fair' && setup.change === 'water'
        ? [
            {
              shape: 'cylinder' as const,
              at: [0.8, 0.2, 0] as const,
              size: [0.04, 0.3, 0.04] as const,
              color: '#3f9b57',
            },
          ]
        : []),
      {
        shape: 'sphere',
        at: [-1.8, 2, -1],
        size: [0.4, 0.4, 0.4],
        color: '#ffd166',
        glow: 0.7,
      },
    ],
    focus: [0, 0.6, 0],
    distance: 3.6,
    sky,
  };
}
