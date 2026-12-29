import type { ReactNode } from 'react';
import {
  KEY_STEPS,
  MATERIALS,
  MATERIAL_COLOURS,
  OBJECT_NAMES,
  keyEnd,
  pairsOf,
} from '@/lib/games/travelling-workshop';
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

const wall = '#fdf3e1';

function Cart({ children }: { children?: ReactNode }) {
  return (
    <>
      <rect width="480" height="260" fill={wall} />
      <rect
        x="20"
        y="30"
        width="440"
        height="180"
        rx="16"
        fill="#f6d7a7"
        stroke="#8a5a2b"
        strokeWidth="5"
      />
      <circle cx="90" cy="222" r="22" fill="#33475a" />
      <circle cx="390" cy="222" r="22" fill="#33475a" />
      {children}
    </>
  );
}

/** A small swatch that shows a material by its look, not only its colour. */
function Swatch({
  material,
  x,
  y,
  w = 60,
  h = 40,
}: {
  material: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
}) {
  const fill = MATERIAL_COLOURS[material] ?? '#ccc';
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width={w}
        height={h}
        rx="6"
        fill={fill}
        stroke={ink}
        strokeWidth="2"
        opacity={material === 'glass' ? 0.6 : 1}
      />
      {material === 'wood' &&
        list(3).map((i) => (
          <path
            key={i}
            d={`M4 ${10 + i * 10}q${w / 2} -6 ${w - 8} 0`}
            stroke="#6b4a32"
            fill="none"
          />
        ))}
      {material === 'fabric' &&
        list(4).map((i) => (
          <line
            key={i}
            x1={i * 15 + 6}
            y1="0"
            x2={i * 15 + 6}
            y2={h}
            stroke="#fff"
            opacity="0.6"
          />
        ))}
      {material === 'metal' && (
        <path
          d={`M6 6L${w - 20} ${h - 6}`}
          stroke="#fff"
          strokeWidth="4"
          opacity="0.8"
        />
      )}
      {material === 'stone' &&
        list(4).map((i) => (
          <circle
            key={i}
            cx={10 + i * 13}
            cy={12 + (i % 2) * 14}
            r="3"
            fill="#6b6b6b"
          />
        ))}
      {material === 'glass' && (
        <path d={`M8 ${h - 8}L20 8`} stroke="#fff" strokeWidth="3" />
      )}
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const { mode, goal } = level;

  if (mode === 'shelf') {
    const boxes: [string, string, string][] = [
      ['carton', 'Carton', '#c9a676'],
      ['plastic', 'Plastic tub', '#3a7bd5'],
      ['grey', 'Grey box', '#9aa5b1'],
      ['crate', 'Crate', '#b07a43'],
    ];
    return (
      <Cart>
        {boxes.map(([id, name, colour], i) => (
          <g key={id}>
            <rect
              x={40 + i * 104}
              y="60"
              width="80"
              height="56"
              fill={colour}
              stroke={setup.box === id ? '#b54708' : ink}
              strokeWidth={setup.box === id ? 4 : 1.5}
            />
            {id === 'crate' &&
              list(3).map((n) => (
                <line
                  key={n}
                  x1={40 + i * 104}
                  y1={74 + n * 14}
                  x2={120 + i * 104}
                  y2={74 + n * 14}
                  stroke="#6b4a32"
                  strokeWidth="2"
                />
              ))}
            <Label x={80 + i * 104} y={134} size={12}>
              {name}
            </Label>
          </g>
        ))}
        <rect x="60" y="150" width="16" height="50" fill="#6b4a32" />
        <rect x="400" y="150" width="16" height="50" fill="#6b4a32" />
        {setup.piece === 'board' && (
          <Swatch material="wood" x={60} y={140} w={356} h={16} />
        )}
        {setup.piece === 'log' && (
          <ellipse cx="238" cy="160" rx="60" ry="16" fill="#8a5a2b" />
        )}
        {setup.piece === 'bark' && (
          <path
            d="M190 160q40 -14 90 0"
            stroke="#5a3a20"
            strokeWidth="8"
            fill="none"
          />
        )}
        {tested && setup.piece === 'board' && (
          <rect
            x="200"
            y="112"
            width="70"
            height="28"
            fill="#b07a43"
            stroke={ink}
          />
        )}
      </Cart>
    );
  }

  if (mode === 'window') {
    const pane = String(setup.pane);
    return (
      <Cart>
        <rect
          x="150"
          y="50"
          width="180"
          height="130"
          fill="#fff"
          stroke="#8a5a2b"
          strokeWidth="8"
        />
        <g opacity={pane === 'glass' ? 1 : 0.1}>
          <ellipse cx="240" cy="140" rx="50" ry="26" fill="#e8e6e1" />
          <circle
            cx="210"
            cy="104"
            r="26"
            fill="#e8e6e1"
            stroke="#b5b1a8"
            strokeWidth="3"
          />
          <Label x={240} y={176} size={11}>
            Marble lion
          </Label>
        </g>
        <Swatch material={pane} x={154} y={54} w={172} h={122} />
        {tested && (
          <Label x={240} y={36} size={13}>
            {pane === 'glass' ? 'Light passes through' : 'The lion is hidden'}
          </Label>
        )}
      </Cart>
    );
  }

  if (mode === 'curtain') {
    const fabric = setup.hang === 'fabric';
    return (
      <Cart>
        <line
          x1="60"
          y1="50"
          x2="420"
          y2="50"
          stroke="#6b4a32"
          strokeWidth="6"
        />
        {fabric ? (
          list(8).map((i) => (
            <path
              key={i}
              d={`M${70 + i * 22} 52q11 70 0 140`}
              stroke="#c2185b"
              strokeWidth="10"
              fill="none"
              opacity={tested ? 0.9 : 0.6}
            />
          ))
        ) : (
          <rect
            x="70"
            y="52"
            width="170"
            height="140"
            fill="#c9a676"
            stroke={ink}
          />
        )}
        <g transform="translate(300 80)">
          <circle cx="0" cy="0" r="18" fill="#fff" stroke={ink} />
          <Label
            x={0}
            y={40}
            size={11}
          >{`Cotton: ${String(setup.cotton)}`}</Label>
          <circle cx="90" cy="0" r="18" fill="#f4f1ea" stroke={ink} />
          <Label
            x={90}
            y={40}
            size={11}
          >{`Wool: ${setup.wool === 'animals' ? 'sheep, goats' : String(setup.wool)}`}</Label>
        </g>
      </Cart>
    );
  }

  if (mode === 'step') {
    const ridged = setup.top === 'ridged';
    const slide = tested ? (ridged ? 1 : 3) : 0;
    return (
      <Cart>
        <rect
          x="60"
          y="150"
          width="360"
          height="20"
          fill="#3a7bd5"
          stroke={ink}
        />
        {ridged &&
          list(18).map((i) => (
            <rect
              key={i}
              x={64 + i * 20}
              y="144"
              width="8"
              height="6"
              fill="#2a5ea5"
            />
          ))}
        <path
          d={`M${100 + slide * 70} 142h60q10 0 10 -10v-20h-30l-40 20z`}
          fill="#e8772e"
          stroke={ink}
        />
        {[1, 2, 3].map((n) => (
          <g key={n}>
            <line
              x1={100 + n * 70}
              y1="176"
              x2={100 + n * 70}
              y2="188"
              stroke={ink}
            />
            <Label x={100 + n * 70} y={202} size={11}>
              {String(n)}
            </Label>
          </g>
        ))}
        <Label x={240} y={60} size={14}>
          {ridged ? 'Ridged top' : 'Smooth top'}
        </Label>
        {tested && (
          <Label
            x={240}
            y={84}
            size={13}
          >{`The shoe slid ${slide} mark${slide === 1 ? '' : 's'}`}</Label>
        )}
      </Cart>
    );
  }

  if (mode === 'tool') {
    const spanner = setup.pick === 'spanner';
    return (
      <Cart>
        <circle cx="140" cy="120" r="30" fill="#9aa5b1" stroke={ink} />
        <polygon
          points="128,108 152,108 160,120 152,132 128,132 120,120"
          fill="#6b7680"
        />
        {spanner ? (
          <path
            d={`M170 ${tested ? 110 : 120}h150l20 -10v20l-20 -10`}
            stroke="#6b7680"
            strokeWidth="14"
            fill="none"
          />
        ) : (
          <path
            d={tested ? 'M170 120q60 30 90 -10t70 20' : 'M170 120h160'}
            stroke="#d6dde2"
            strokeWidth="10"
            fill="none"
          />
        )}
        <Label x={240} y={60} size={14}>
          {spanner ? 'Metal spanner' : 'Foil shape'}
        </Label>
        {tested && (
          <Label x={240} y={190} size={13}>
            {spanner ? 'It kept its shape' : 'The foil bent'}
          </Label>
        )}
      </Cart>
    );
  }

  if (mode === 'venn') {
    const objects = pairsOf(goal.items).map(([object]) => object);
    const where: Record<string, [number, number]> = {
      a: [150, 120],
      b: [330, 120],
      both: [240, 120],
      neither: [240, 210],
    };
    return (
      <>
        <rect width="480" height="260" fill={wall} />
        <ellipse
          cx="190"
          cy="115"
          rx="130"
          ry="85"
          fill="#f48fb1"
          opacity="0.35"
          stroke={ink}
        />
        <ellipse
          cx="290"
          cy="115"
          rx="130"
          ry="85"
          fill="#7ec8e3"
          opacity="0.35"
          stroke={ink}
        />
        <Label x={110} y={30} size={14}>
          {String(goal.a)}
        </Label>
        <Label x={370} y={30} size={14}>
          {String(goal.b)}
        </Label>
        {objects.map((object, i) => {
          const place = String(setup[object]);
          const [x, y] = where[place] ?? where.neither;
          const offset =
            objects.filter((o, j) => j < i && setup[o] === place).length * 26;
          return (
            <g key={object}>
              <circle
                cx={x}
                cy={y - 14 + offset}
                r="10"
                fill="#fff"
                stroke={ink}
              />
              <Lines
                x={x}
                y={y + 8 + offset}
                text={OBJECT_NAMES[object]}
                size={11}
                width={14}
              />
            </g>
          );
        })}
      </>
    );
  }

  if (mode === 'key') {
    const end = keyEnd(setup);
    return (
      <>
        <rect width="480" height="260" fill={wall} />
        <circle cx="60" cy="120" r="30" fill="#c9d4db" stroke={ink} />
        <path d="M40 140L80 100" stroke="#fff" strokeWidth="5" />
        <Label x={60} y={176} size={12}>
          {OBJECT_NAMES[String(goal.object)]}
        </Label>
        {KEY_STEPS.map(({ key, ask }, i) => (
          <g key={key} transform={`translate(${130 + i * 110} ${40 + i * 50})`}>
            <rect
              width="140"
              height="40"
              rx="8"
              fill="#fff"
              stroke={setup[key] === 'yes' ? '#b54708' : ink}
            />
            <Lines x={70} y={17} text={ask} size={11} width={22} />
          </g>
        ))}
        <Swatch material={end} x={380} y={200} w={80} h={40} />
        <Label x={300} y={226} size={14}>{`Key says: ${MATERIALS[end]}`}</Label>
      </>
    );
  }

  const objects = pairsOf(goal.items);
  return (
    <Cart>
      {objects.map(([object], i) => (
        <g key={object}>
          <Swatch
            material={String(setup[object])}
            x={60 + i * 135}
            y={70}
            w={100}
            h={70}
          />
          <Lines
            x={110 + i * 135}
            y={164}
            text={OBJECT_NAMES[object]}
            size={13}
            width={14}
          />
          <Label x={110 + i * 135} y={196} size={12}>
            {MATERIALS[String(setup[object])]}
          </Label>
        </g>
      ))}
    </Cart>
  );
}

const block = (
  at: Solid['at'],
  size: Solid['size'],
  material: string,
  extra: Partial<Solid> = {},
): Solid => ({
  shape: 'box',
  at,
  size,
  color: MATERIAL_COLOURS[material] ?? material,
  metal: material === 'metal',
  clear: material === 'glass' ? 0.6 : 0,
  ...extra,
});

/** The cart as a solid model, with each repaired part in its chosen material. */
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const tested = wasTested(outcome);
  const { mode, goal } = level;
  const cart = [
    block([0, 0.6, -0.6], [3.2, 1.6, 0.1], '#f6d7a7'),
    block([0, -0.15, 0], [3.2, 0.1, 1.4], '#8a5a2b'),
    {
      shape: 'cylinder' as const,
      at: [-1.2, -0.3, 0.7] as const,
      size: [0.4, 0.1, 0.4] as const,
      color: '#33475a',
      turn: [0, 90] as const,
    },
    {
      shape: 'cylinder' as const,
      at: [1.2, -0.3, 0.7] as const,
      size: [0.4, 0.1, 0.4] as const,
      color: '#33475a',
      turn: [0, 90] as const,
    },
  ];
  if (mode === 'match' || mode === 'venn') {
    const objects = pairsOf(goal.items);
    return {
      solids: [
        ...cart,
        ...objects.map(([object], i) =>
          block(
            [-1 + i, 0.3, 0],
            [0.6, 0.6, 0.6],
            mode === 'match'
              ? String(setup[object])
              : ['#e57399', '#7ec8e3', '#ffd166'][i],
          ),
        ),
      ],
      focus: [0, 0.4, 0],
      distance: 3.6,
      sky: wall,
    };
  }
  if (mode === 'window') {
    return {
      solids: [
        ...cart,
        {
          shape: 'sphere',
          at: [0, 0.4, -0.3],
          size: [0.6, 0.5, 0.5],
          color: '#e8e6e1',
        },
        block([0, 0.5, 0.2], [1.2, 1, 0.05], String(setup.pane)),
      ],
      focus: [0, 0.5, 0],
      distance: 3.4,
      sky: wall,
    };
  }
  if (mode === 'step') {
    const ridged = setup.top === 'ridged';
    return {
      solids: [
        ...cart,
        block([0, 0.05, 0], [2.4, 0.1, 0.6], 'plastic'),
        ...(ridged
          ? list(10).map((i) =>
              block([-1.1 + i * 0.24, 0.12, 0], [0.06, 0.04, 0.6], '#2a5ea5'),
            )
          : []),
        block(
          [-0.8 + (tested ? (ridged ? 0.3 : 1) : 0), 0.22, 0],
          [0.4, 0.16, 0.2],
          '#e8772e',
        ),
      ],
      focus: [0, 0.2, 0],
      distance: 3.2,
      sky: wall,
    };
  }
  if (mode === 'tool') {
    const spanner = setup.pick === 'spanner';
    return {
      solids: [
        ...cart,
        {
          shape: 'cylinder',
          at: [-0.8, 0.5, 0],
          size: [0.3, 0.2, 0.3],
          color: '#6b7680',
          metal: true,
          turn: [0, 90],
        },
        block(
          [0.1, 0.5, 0.1],
          [1.4, 0.08, 0.04],
          spanner ? 'metal' : '#d6dde2',
          {
            turn: [0, 0, tested && !spanner ? -20 : 0],
          },
        ),
      ],
      focus: [0, 0.5, 0],
      distance: 3.2,
      sky: wall,
    };
  }
  if (mode === 'curtain') {
    const fabric = setup.hang === 'fabric';
    return {
      solids: [
        ...cart,
        {
          shape: 'cylinder',
          at: [0, 1.35, 0],
          size: [0.05, 2.6, 0.05],
          color: '#6b4a32',
          turn: [0, 0, 90],
        },
        ...(fabric
          ? list(6).map((i) =>
              block([-1 + i * 0.18, 0.7, 0], [0.12, 1.3, 0.05], 'fabric', {
                turn: [i % 2 ? 20 : -20, 0],
              }),
            )
          : [block([-0.6, 0.7, 0], [1, 1.3, 0.05], '#c9a676')]),
      ],
      focus: [0, 0.6, 0],
      distance: 3.6,
      sky: wall,
    };
  }
  // The shelf and the key both centre on the shelf with a box on it.
  const piece = String(setup.piece ?? 'board');
  const end = mode === 'key' ? keyEnd(setup) : 'wood';
  return {
    solids: [
      ...cart,
      block([-1.4, 0.25, 0], [0.1, 0.5, 0.6], 'wood'),
      block([1.4, 0.25, 0], [0.1, 0.5, 0.6], 'wood'),
      ...(piece === 'log'
        ? [
            {
              shape: 'cylinder' as const,
              at: [0, 0.6, 0] as const,
              size: [0.3, 2.6, 0.3] as const,
              color: '#8a5a2b',
              turn: [0, 0, 90] as const,
            },
          ]
        : [
            block(
              [0, 0.55, 0],
              [2.9, 0.08, 0.6],
              piece === 'bark' ? '#5a3a20' : 'wood',
            ),
          ]),
      block(
        [0, 0.8, 0],
        [0.5, 0.4, 0.4],
        mode === 'key'
          ? end
          : String(setup.box) === 'crate'
            ? 'wood'
            : '#c9a676',
      ),
    ],
    focus: [0, 0.5, 0],
    distance: 3.6,
    sky: wall,
  };
}
