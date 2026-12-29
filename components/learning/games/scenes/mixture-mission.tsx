import { items } from '@/lib/games/level';
import {
  GRAIN_MM,
  GRAIN_NAMES,
  LAYERS,
  OBJECTS,
  SOLID_NAMES,
  SOLUBLE,
  SUGAR_RESULTS,
  TEMPERATURE_RESULTS,
  dirtThrough,
  layersOf,
  separate,
  sieveKeeps,
  stepsOf,
} from '@/lib/games/mixture-mission';
import type { Solid, Model3D } from '@/lib/three-d/model';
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

const looks: Readonly<Record<string, { fill: string; r: number }>> = {
  iron: { fill: '#3d4650', r: 2.5 },
  sand: { fill: '#d9a441', r: 3.5 },
  salt: { fill: '#ffffff', r: 3 },
  chalk: { fill: '#f4f1ea', r: 4 },
  flour: { fill: '#fbf6e9', r: 1.6 },
  seeds: { fill: '#7a5230', r: 5 },
  pasta: { fill: '#f2c14e', r: 9 },
};
const objectColour: Readonly<Record<string, string>> = {
  paperclip: '#8fa3b0',
  nail: '#5b6670',
  copper: '#c46a2b',
  foil: '#d6dde2',
  dowel: '#b07a43',
  plastic: '#3a7bd5',
};
const layerColour: Readonly<Record<string, string>> = {
  cotton: '#ffffff',
  fine: '#e8c98a',
  coarse: '#c9a15c',
  gravel: '#8a8f94',
};

function Grains({
  solid,
  x,
  y,
  width,
  height,
  count = 14,
}: {
  solid: string;
  x: number;
  y: number;
  width: number;
  height: number;
  count?: number;
}) {
  const { fill, r } = looks[solid] ?? looks.sand;
  return (
    <>
      {scatter(count, x, y, width, height).map(([cx, cy], i) =>
        solid === 'iron' ? (
          <rect
            key={i}
            x={cx}
            y={cy}
            width="7"
            height="2"
            fill={fill}
            transform={`rotate(${(i * 47) % 180} ${cx} ${cy})`}
          />
        ) : (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill={fill}
            stroke={ink}
            strokeWidth="0.8"
          />
        ),
      )}
    </>
  );
}

function Beaker({
  x,
  y,
  fill,
  label,
}: {
  x: number;
  y: number;
  fill?: string;
  label?: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {fill && <rect x="3" y="30" width="74" height="47" fill={fill} />}
      <path
        d="M0 0V76q0 4 4 4H76q4 0 4-4V0"
        fill="none"
        stroke="#5d7687"
        strokeWidth="4"
      />
      {label && (
        <Label x={40} y={100} size={14}>
          {label}
        </Label>
      )}
    </g>
  );
}

function DoNotDrink({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="132" height="30" rx="6" fill="#b42318" />
      <Label x={66} y={21} size={15} fill="#fff">
        DO NOT DRINK
      </Label>
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const { mode, goal } = level;
  const backdrop = (
    <>
      <rect width="480" height="260" fill="#e9f1f6" />
      <rect y="226" width="480" height="34" fill="#01304c" opacity="0.85" />
    </>
  );

  if (mode === 'magnet') {
    const pulled = tested && setup.tool === 'magnet';
    const rack = items(goal.rack);
    return (
      <>
        {backdrop}
        <ellipse
          cx="120"
          cy="196"
          rx="92"
          ry="22"
          fill="#fff"
          stroke="#8fa3b0"
          strokeWidth="3"
        />
        <Grains
          solid="sand"
          x={46}
          y={180}
          width={148}
          height={26}
          count={24}
        />
        {!pulled && (
          <Grains
            solid="iron"
            x={52}
            y={182}
            width={136}
            height={22}
            count={12}
          />
        )}
        {setup.tool === 'magnet' && (
          <g transform={`translate(120 ${pulled ? 70 : 110})`}>
            <path
              d="M-34 0V-34a34 34 0 0 1 68 0V0H48V-34a48 48 0 0 0-96 0V0z"
              fill="#c23b32"
              stroke={ink}
              strokeWidth="2"
            />
            <rect
              x="-48"
              y="0"
              width="14"
              height="14"
              fill="#d6dde2"
              stroke={ink}
            />
            <rect
              x="34"
              y="0"
              width="14"
              height="14"
              fill="#d6dde2"
              stroke={ink}
            />
            {pulled && (
              <Grains
                solid="iron"
                x={-44}
                y={18}
                width={88}
                height={14}
                count={12}
              />
            )}
          </g>
        )}
        {setup.tool === 'sieve' && (
          <Label x={120} y={110}>
            Sieve: grains too alike
          </Label>
        )}
        {setup.tool === 'filter' && (
          <Label x={120} y={110}>
            No liquid to filter
          </Label>
        )}
        <Label x={120} y={244} size={15} fill="#fff">
          {pulled
            ? 'Iron: 3 g lifted · Sand: 15 g stays'
            : 'Sand 15 g + iron 3 g'}
        </Label>
        {rack.map((object, i) => {
          const chosen = setup.pick === object;
          return (
            <g
              key={object}
              transform={`translate(${282 + (i % 2) * 96} ${44 + Math.floor(i / 2) * 92})`}
            >
              <rect
                width="84"
                height="76"
                rx="10"
                fill="#fff"
                stroke={chosen ? '#b54708' : '#8fa3b0'}
                strokeWidth={chosen ? 5 : 2}
              />
              <rect
                x="18"
                y="20"
                width="48"
                height="12"
                rx="6"
                fill={objectColour[object]}
                stroke={ink}
              />
              <Lines
                x={42}
                y={52}
                text={OBJECTS[object]}
                size={12}
                width={12}
              />
            </g>
          );
        })}
      </>
    );
  }

  if (mode === 'sieve') {
    const grains = items(goal.grains);
    const hole = Number(setup.hole);
    const keeps = tested ? sieveKeeps(hole, grains) : grains;
    const through = grains.filter((g) => !keeps.includes(g));
    return (
      <>
        {backdrop}
        <path
          d="M90 70H300L270 130H120z"
          fill="#fff"
          stroke="#5d7687"
          strokeWidth="4"
        />
        {list(Math.round(180 / (hole * 6 + 10))).map((i) => (
          <line
            key={i}
            x1={100 + i * (hole * 6 + 10)}
            y1="72"
            x2={124 + i * (hole * 6 + 10) * 0.82}
            y2="128"
            stroke="#8fa3b0"
            strokeWidth="1.5"
          />
        ))}
        {keeps.map((g, n) => (
          <Grains
            key={g}
            solid={g}
            x={130 + n * 10}
            y={84}
            width={130}
            height={30}
            count={g === 'flour' ? 30 : 9}
          />
        ))}
        <Beaker x={155} y={140} />
        {through.map((g) => (
          <Grains
            key={g}
            solid={g}
            x={162}
            y={190}
            width={66}
            height={24}
            count={g === 'flour' ? 30 : 8}
          />
        ))}
        <Label x={195} y={52}>{`Sieve with ${hole} mm holes`}</Label>
        <g transform="translate(330 70)">
          {grains.map((g, i) => (
            <g key={g} transform={`translate(0 ${i * 56})`}>
              <circle
                cx="20"
                cy="18"
                r={Math.max(2, Math.min(18, GRAIN_MM[g] * 2))}
                fill={looks[g].fill}
                stroke={ink}
              />
              <Label x={48} y={14} size={14} anchor="start">
                {GRAIN_NAMES[g]}
              </Label>
              <Label
                x={48}
                y={32}
                size={13}
                anchor="start"
              >{`about ${GRAIN_MM[g]} mm`}</Label>
            </g>
          ))}
        </g>
        <Label x={195} y={244} size={15} fill="#fff">
          {tested
            ? `Stayed: ${keeps.map((g) => GRAIN_NAMES[g]).join(', ') || 'nothing'}`
            : 'Shake to find out'}
        </Label>
      </>
    );
  }

  if (mode === 'liquid') {
    const solid = String(goal.solid);
    const dissolved = SOLUBLE.has(solid);
    const kit = String(setup.kit);
    const water = dissolved
      ? 'rgba(140,200,234,0.8)'
      : solid === 'chalk'
        ? '#dfe6ea'
        : '#b9c7a0';
    let left = '';
    let below = '';
    if (tested) {
      if (kit === 'dish') {
        left = `${SOLID_NAMES[solid]} left in the dish`;
        below = 'Water went into the air';
      } else if (kit === 'paper' && !dissolved) {
        left = `${SOLID_NAMES[solid]} on the paper`;
        below = 'Clear water in the flask';
      } else {
        left = 'Nothing caught';
        below = dissolved
          ? 'Salt water in the flask'
          : `${SOLID_NAMES[solid]} and water in the flask`;
      }
    }
    return (
      <>
        {backdrop}
        <Beaker
          x={30}
          y={100}
          fill={water}
          label={dissolved ? 'Clear solution' : 'Cloudy mixture'}
        />
        {!dissolved && (
          <Grains
            solid={solid}
            x={36}
            y={150}
            width={68}
            height={24}
            count={16}
          />
        )}
        {dissolved &&
          scatter(16, 36, 136, 68, 40).map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="1.4" fill="#fff" />
          ))}
        <Arrow from={[124, 150]} to={[176, 150]} color="#b54708" />
        {kit === 'dish' ? (
          <g transform="translate(250 130)">
            <path
              d="M0 0q70 50 140 0z"
              fill={tested ? '#fff' : water}
              stroke="#5d7687"
              strokeWidth="4"
            />
            {tested && (
              <Grains
                solid={solid}
                x={30}
                y={4}
                width={80}
                height={12}
                count={14}
              />
            )}
            <path
              d="M40 60l10 30M70 60v30M100 60l-10 30"
              stroke="#d97706"
              strokeWidth="5"
            />
            {tested && (
              <path
                d="M40 -10q8-20 0-40M70 -10q8-20 0-40M100 -10q8-20 0-40"
                fill="none"
                stroke="#8fa3b0"
                strokeWidth="3"
                strokeDasharray="6 6"
              />
            )}
          </g>
        ) : (
          <g transform="translate(250 40)">
            {kit === 'sieve' ? (
              <path
                d="M0 20H140L110 70H30z"
                fill="none"
                stroke="#5d7687"
                strokeWidth="4"
                strokeDasharray="4 4"
              />
            ) : (
              <path
                d="M0 20H140L80 90V120H60V90z"
                fill={kit === 'paper' ? '#fff' : 'none'}
                stroke="#5d7687"
                strokeWidth="4"
              />
            )}
            {tested && kit === 'paper' && !dissolved && (
              <Grains
                solid={solid}
                x={40}
                y={32}
                width={60}
                height={20}
                count={12}
              />
            )}
            <Beaker
              x={30}
              y={110}
              fill={
                tested
                  ? kit === 'paper' && !dissolved
                    ? 'rgba(140,200,234,0.8)'
                    : water
                  : undefined
              }
            />
          </g>
        )}
        <Label x={320} y={30} size={15}>
          {left}
        </Label>
        <Label x={240} y={248} size={15} fill="#fff">
          {below || 'Choose the apparatus, then run the test'}
        </Label>
      </>
    );
  }

  if (mode === 'fair') {
    const both = setup.change === 'both';
    const temps =
      setup.change === 'temperature' || both
        ? ['20 °C', '50 °C']
        : ['30 °C', '30 °C'];
    return (
      <>
        {backdrop}
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${70 + i * 200} 60)`}>
            <Beaker
              x={0}
              y={both && i === 1 ? 30 : 0}
              fill={i ? '#a8dcea' : '#cfe8f3'}
            />
            <Label x={40} y={130}>
              {temps[i]}
            </Label>
            {setup.change === 'stirring' && i === 1 && (
              <path
                d="M40 60L70 -10"
                stroke="#8a5a2b"
                strokeWidth="6"
                strokeLinecap="round"
              />
            )}
            <Label x={40} y={150} size={14}>
              {both ? (i ? '50 ml water' : '100 ml water') : '100 ml water'}
            </Label>
          </g>
        ))}
        <g transform="translate(420 70)">
          <circle r="34" fill="#fff" stroke="#01304c" strokeWidth="5" />
          <path d="M0 0V-24M0 0L14 8" stroke={ink} strokeWidth="4" />
          <Lines
            x={0}
            y={58}
            text={
              setup.measure === 'time'
                ? 'Timing it'
                : 'Measuring something else'
            }
            size={13}
            width={12}
          />
        </g>
        <Label x={240} y={248} size={15} fill="#fff">
          Does warmer water dissolve sugar faster?
        </Label>
      </>
    );
  }

  if (mode === 'graph' || mode === 'bars') {
    const ox = 70;
    const oy = 210;
    const plotH = 160;
    const plotW = 330;
    const yOf = (s: number) => oy - (s / 140) * plotH;
    const axes = (
      <>
        <path
          d={`M${ox} ${oy - plotH - 10}V${oy}H${ox + plotW}`}
          fill="none"
          stroke={ink}
          strokeWidth="3"
        />
        {[0, 35, 70, 105, 140].map((s) => (
          <g key={s}>
            <line x1={ox - 5} x2={ox} y1={yOf(s)} y2={yOf(s)} stroke={ink} />
            <Label x={ox - 10} y={yOf(s) + 5} size={12} anchor="end">
              {String(s)}
            </Label>
          </g>
        ))}
        <Lines x={30} y={30} text="Time (s)" size={13} width={8} />
      </>
    );
    if (mode === 'bars') {
      const types = Object.entries(SUGAR_RESULTS);
      const asLine = setup.chart === 'line';
      return (
        <>
          <rect width="480" height="260" fill="#fff" />
          {axes}
          {asLine && (
            <polyline
              points={types
                .map(([, s], i) => `${ox + 60 + i * 100},${yOf(s)}`)
                .join(' ')}
              fill="none"
              stroke="#b54708"
              strokeWidth="4"
            />
          )}
          {types.map(([type, s], i) =>
            asLine ? (
              <circle
                key={type}
                cx={ox + 60 + i * 100}
                cy={yOf(s)}
                r="6"
                fill="#b54708"
              />
            ) : (
              <rect
                key={type}
                x={ox + 30 + i * 100}
                y={yOf(s)}
                width="60"
                height={oy - yOf(s)}
                fill={setup.fastest === type ? '#b54708' : '#3a7bd5'}
              />
            ),
          )}
          {types.map(([type, s], i) => (
            <g key={`${type}-label`}>
              <Label x={ox + 60 + i * 100} y={oy + 20} size={13}>
                {type}
              </Label>
              <Label
                x={ox + 60 + i * 100}
                y={yOf(s) - 8}
                size={13}
              >{`${s} s`}</Label>
            </g>
          ))}
          <Label x={ox + plotW / 2} y={oy + 42} size={13}>
            Type of sugar
          </Label>
        </>
      );
    }
    const xOf = (t: number) => ox + ((t - 10) / 50) * plotW;
    const points = TEMPERATURE_RESULTS.map(
      ([t, s]) => [t, t === goal.at ? Number(setup.time) : s] as const,
    );
    return (
      <>
        <rect width="480" height="260" fill="#fff" />
        {axes}
        {[20, 30, 40, 50].map((t) => (
          <Label key={t} x={xOf(t)} y={oy + 20} size={12}>{`${t}`}</Label>
        ))}
        <Label x={ox + plotW / 2} y={oy + 42} size={13}>
          Water temperature (°C)
        </Label>
        <polyline
          points={points.map(([t, s]) => `${xOf(t)},${yOf(s)}`).join(' ')}
          fill="none"
          stroke="#3a7bd5"
          strokeWidth="3"
        />
        {points.map(([t, s]) => (
          <circle
            key={t}
            cx={xOf(t)}
            cy={yOf(s)}
            r="7"
            fill={t === goal.at ? '#b54708' : '#3a7bd5'}
            stroke={ink}
          />
        ))}
        <Label
          x={xOf(Number(goal.at)) + 12}
          y={yOf(Number(setup.time)) - 10}
          size={13}
          anchor="start"
        >{`${setup.time} s`}</Label>
      </>
    );
  }

  if (mode === 'bottle') {
    const layers = layersOf(setup);
    const dirt = tested ? dirtThrough(setup) : 100;
    return (
      <>
        {backdrop}
        <path
          d="M120 30H220V180L190 210H150L120 180z"
          fill="#fff"
          stroke="#5d7687"
          strokeWidth="4"
        />
        {layers.map((layer, i) => (
          <g key={i}>
            <rect
              x="124"
              y={150 - i * 30}
              width="92"
              height="28"
              fill={layerColour[layer]}
              stroke="#8fa3b0"
            />
            <Label x={250} y={168 - i * 30} size={13} anchor="start">
              {LAYERS[layer]}
            </Label>
          </g>
        ))}
        <Label x={170} y={22} size={13}>
          Dirty water in
        </Label>
        <Beaker x={130} y={140} />
        <rect
          x="134"
          y="200"
          width="72"
          height="18"
          fill={`rgba(120,90,40,${0.15 + dirt / 140})`}
        />
        <Label x={170} y={250} size={13} fill="#fff">
          {tested
            ? `Modelled appearance: ${100 - dirt}% clearer`
            : 'Outlet at the bottom'}
        </Label>
        <DoNotDrink x={330} y={30} />
      </>
    );
  }

  // The final plan.
  const { piles, left, wet } = separate(level, setup);
  const shown = tested
    ? [...piles.map((p) => [...p]), ...(!wet && left.length ? [[...left]] : [])]
    : [];
  return (
    <>
      {backdrop}
      <Beaker
        x={30}
        y={90}
        fill={tested && wet ? '#8cc8ea' : undefined}
        label={tested ? 'Jar at the end' : 'Mixed, dry jar'}
      />
      {(tested ? (wet ? left : []) : items(goal.mix)).map((solid) => (
        <Grains
          key={solid}
          solid={solid}
          x={36}
          y={140}
          width={68}
          height={26}
          count={10}
        />
      ))}
      {tested ? (
        shown.map((pile, i) => (
          <g key={i} transform={`translate(${190 + i * 96} 90)`}>
            <rect
              width="80"
              height="80"
              rx="10"
              fill="#fff"
              stroke="#8fa3b0"
              strokeWidth="3"
            />
            {pile.map((solid, n) => (
              <Grains
                key={solid}
                solid={solid}
                x={10 + n * 6}
                y={30}
                width={60}
                height={34}
                count={10}
              />
            ))}
            <Lines
              x={40}
              y={104}
              text={pile.map((s) => SOLID_NAMES[s]).join(' + ')}
              size={13}
              width={12}
            />
          </g>
        ))
      ) : (
        <Lines
          x={310}
          y={110}
          text={`Plan: ${stepsOf(setup).length} steps to fill the iron, sand and salt boxes`}
          width={26}
          size={16}
        />
      )}
      <Label x={240} y={248} size={15} fill="#fff">
        3 g iron + 15 g sand + 8 g salt = 26 g
      </Label>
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
const grains3D = (
  solid: string,
  x: number,
  y: number,
  z: number,
  spread: number,
  count = 10,
): Solid[] =>
  list(count).map((i) => {
    const r = Math.max(0.025, Math.min(0.14, (GRAIN_MM[solid] ?? 1) * 0.015));
    return {
      shape: solid === 'iron' ? 'cylinder' : 'sphere',
      at: [
        x + (((i * 0.7549) % 1) - 0.5) * spread,
        y + (i % 3) * r,
        z + (((i * 0.5698) % 1) - 0.5) * spread,
      ],
      size: solid === 'iron' ? [0.03, 0.14, 0.03] : [r * 2, r * 2, r * 2],
      color: looks[solid]?.fill ?? '#d9a441',
      turn: solid === 'iron' ? [i * 40, 80] : undefined,
      metal: solid === 'iron',
    };
  });

/** The same stations, as solid models the learner can turn round. */
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const tested = wasTested(outcome);
  const table = box([0, -0.05, 0], [4, 0.1, 2.2], '#d9cbb3');
  const { mode, goal } = level;
  if (mode === 'magnet') {
    const pulled = tested && setup.tool === 'magnet';
    return {
      solids: [
        table,
        {
          shape: 'cylinder',
          at: [-0.8, 0.05, 0],
          size: [1.2, 0.1, 1.2],
          color: '#ffffff',
        },
        ...grains3D('sand', -0.8, 0.12, 0, 0.9, 30),
        ...(pulled
          ? grains3D('iron', -0.8, 1.0, 0, 0.4, 12)
          : grains3D('iron', -0.8, 0.14, 0, 0.8, 12)),
        ...(setup.tool === 'magnet'
          ? [
              box([-1.05, pulled ? 1.25 : 0.9, 0], [0.15, 0.6, 0.2], '#c23b32'),
              box([-0.55, pulled ? 1.25 : 0.9, 0], [0.15, 0.6, 0.2], '#c23b32'),
              box([-0.8, pulled ? 1.6 : 1.25, 0], [0.65, 0.15, 0.2], '#c23b32'),
            ]
          : []),
        ...items(goal.rack).map((object, i) =>
          box(
            [0.6 + (i % 2) * 0.7, 0.08, -0.4 + Math.floor(i / 2) * 0.8],
            [0.5, 0.12, 0.12],
            objectColour[object],
            {
              metal: METAL3D.has(object),
              glow: setup.pick === object ? 0.25 : 0,
            },
          ),
        ),
      ],
      focus: [0, 0.4, 0],
      distance: 4,
    };
  }
  if (mode === 'sieve') {
    const grains = items(goal.grains);
    const keeps = tested ? sieveKeeps(Number(setup.hole), grains) : grains;
    return {
      solids: [
        table,
        {
          shape: 'cylinder',
          at: [0, 1.1, 0],
          size: [1.4, 0.3, 1.4],
          color: '#c9d4db',
          metal: true,
          clear: 0.5,
        },
        {
          shape: 'cylinder',
          at: [0, 0.3, 0],
          size: [1.1, 0.6, 1.1],
          color: '#cfe0ea',
          clear: 0.6,
        },
        ...keeps.flatMap((g) =>
          grains3D(g, 0, 1.2, 0, 0.9, g === 'flour' ? 30 : 10),
        ),
        ...grains
          .filter((g) => !keeps.includes(g))
          .flatMap((g) => grains3D(g, 0, 0.1, 0, 0.7, g === 'flour' ? 30 : 10)),
      ],
      focus: [0, 0.6, 0],
      distance: 3.6,
    };
  }
  if (mode === 'liquid') {
    const solid = String(goal.solid);
    const dissolved = SOLUBLE.has(solid);
    const caught = tested && setup.kit === 'paper' && !dissolved;
    const dried = tested && setup.kit === 'dish';
    return {
      solids: [
        table,
        {
          shape: 'cylinder',
          at: [-1, 0.35, 0],
          size: [0.7, 0.7, 0.7],
          color: dissolved ? '#8cc8ea' : '#b9c7a0',
          clear: 0.45,
        },
        ...(dissolved ? [] : grains3D(solid, -1, 0.08, 0, 0.5, 12)),
        ...(setup.kit === 'dish'
          ? [
              {
                shape: 'cylinder' as const,
                at: [0.8, 0.3, 0] as const,
                size: [1, 0.12, 1] as const,
                color: '#ffffff',
              },
              {
                shape: 'cone' as const,
                at: [0.8, 0.1, 0] as const,
                size: [0.5, 0.25, 0.5] as const,
                color: '#d97706',
                glow: 0.4,
              },
              ...(dried ? grains3D(solid, 0.8, 0.38, 0, 0.6, 14) : []),
            ]
          : [
              {
                shape: 'cone' as const,
                at: [0.8, 1.15, 0] as const,
                size: [0.9, 0.6, 0.9] as const,
                turn: [0, 180] as const,
                color: setup.kit === 'paper' ? '#ffffff' : '#c9d4db',
                clear: 0.3,
              },
              {
                shape: 'cylinder' as const,
                at: [0.8, 0.3, 0] as const,
                size: [0.6, 0.6, 0.6] as const,
                color: caught ? '#a8dcea' : '#dfe6ea',
                clear: 0.5,
              },
              ...(caught ? grains3D(solid, 0.8, 1.15, 0, 0.3, 10) : []),
            ]),
      ],
      focus: [0, 0.5, 0],
      distance: 3.8,
    };
  }
  if (mode === 'bottle') {
    const layers = layersOf(setup);
    const dirt = tested ? dirtThrough(setup) : 100;
    return {
      solids: [
        table,
        ...layers.map((layer, i) => ({
          shape: 'cylinder' as const,
          at: [0, 0.95 + i * 0.28, 0] as const,
          size: [0.8, 0.26, 0.8] as const,
          color: layerColour[layer],
        })),
        {
          shape: 'cylinder',
          at: [0, 1.35, 0],
          size: [0.86, 1.3, 0.86],
          color: '#e8f4fa',
          clear: 0.75,
        },
        {
          shape: 'cylinder',
          at: [0, 0.3, 0],
          size: [0.7, 0.6, 0.7],
          color: dirt > 60 ? '#8a6a3a' : '#b9c7a0',
          clear: 0.4,
        },
        box([1.2, 0.5, 0], [0.9, 0.4, 0.05], '#b42318'),
      ],
      focus: [0, 0.8, 0],
      distance: 3.8,
    };
  }
  if (mode === 'plan') {
    const { piles, left, wet } = separate(level, setup);
    const all = tested
      ? [...piles, ...(!wet && left.length ? [left] : [])]
      : [items(goal.mix)];
    return {
      solids: [
        table,
        ...all.flatMap((pile, i) => [
          box([-1.2 + i * 0.85, 0.15, 0], [0.7, 0.3, 0.7], '#ffffff', {
            clear: 0.4,
          }),
          ...pile.flatMap((solid) =>
            grains3D(solid, -1.2 + i * 0.85, 0.12, 0, 0.5, 10),
          ),
        ]),
      ],
      focus: [0, 0.3, 0],
      distance: 3.6,
    };
  }
  if (mode === 'fair') {
    const both = setup.change === 'both';
    return {
      solids: [
        table,
        {
          shape: 'cylinder',
          at: [-0.7, 0.35, 0],
          size: [0.7, 0.7, 0.7],
          color: '#cfe8f3',
          clear: 0.4,
        },
        {
          shape: 'cylinder',
          at: [0.7, both ? 0.2 : 0.35, 0],
          size: [0.7, both ? 0.4 : 0.7, 0.7],
          color: setup.change === 'stirring' ? '#cfe8f3' : '#f6b38a',
          clear: 0.4,
        },
        ...(setup.change === 'stirring'
          ? [
              {
                shape: 'cylinder' as const,
                at: [0.75, 0.75, 0] as const,
                size: [0.05, 0.9, 0.05] as const,
                color: '#8a5a2b',
                turn: [0, 20] as const,
              },
            ]
          : []),
        {
          shape: 'cylinder',
          at: [1.5, 0.05, 0.6],
          size: [0.4, 0.1, 0.4],
          color: '#01304c',
        },
      ],
      focus: [0, 0.4, 0],
      distance: 3.6,
    };
  }
  // Results stations are drawn as solid bars.
  const values: [string, number][] =
    mode === 'bars'
      ? Object.entries(SUGAR_RESULTS)
      : TEMPERATURE_RESULTS.map(([t, s]) => [
          `${t}`,
          t === goal.at ? Number(setup.time) : s,
        ]);
  return {
    solids: [
      table,
      ...values.map(([, s], i) =>
        box(
          [-1.2 + i * 0.8, (s / 140) * 0.8, 0],
          [0.45, (s / 140) * 1.6, 0.45],
          i === 2 && mode === 'graph' ? '#b54708' : '#3a7bd5',
        ),
      ),
    ],
    focus: [0, 0.6, 0],
    distance: 3.8,
    sky: '#ffffff',
  };
}

const METAL3D = new Set(['paperclip', 'nail', 'copper', 'foil']);
