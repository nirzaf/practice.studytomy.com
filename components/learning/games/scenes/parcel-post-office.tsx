import { parcelTotal } from '@/lib/games/parcel-post-office';
import {
  Label,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { bench, clamp } from './physics-kit';

const wall = '#f3e2c2';
const brown = '#a9743f';
const darkBrown = '#6b4423';
const blue = '#2f6f8f';
const gold = '#f2c14e';

function Mole({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="8" rx="21" ry="24" fill="#5d4a3a" />
      <ellipse cx="0" cy="2" rx="13" ry="11" fill="#d9b48f" />
      <circle
        cx="-6"
        cy="-2"
        r="5"
        fill="none"
        stroke={ink}
        strokeWidth="2.5"
      />
      <circle cx="6" cy="-2" r="5" fill="none" stroke={ink} strokeWidth="2.5" />
      <circle cx="-6" cy="-2" r="1.8" fill={ink} />
      <circle cx="6" cy="-2" r="1.8" fill={ink} />
      <ellipse cx="0" cy="6" rx="4" ry="3" fill="#c97b8a" />
      <path d="M-16-12q16-14 32 0l-3 7h-26z" fill={blue} />
      <rect x="-19" y="-7" width="38" height="5" rx="2" fill="#1d4a61" />
      <Label x={0} y={48} size={15}>
        Milo
      </Label>
    </g>
  );
}

function Room() {
  return (
    <>
      <rect width="480" height="260" fill={wall} />
      <rect y="204" width="480" height="56" fill={brown} />
      <rect y="196" width="480" height="12" fill={darkBrown} />
      <rect
        x="356"
        y="18"
        width="104"
        height="64"
        rx="6"
        fill="#fff"
        stroke={darkBrown}
        strokeWidth="3"
      />
      <Label x={408} y={46} size={16}>
        POST
      </Label>
      <Label x={408} y={68} size={15}>
        QAR stamps
      </Label>
      {list(4).map((i) => (
        <rect
          key={i}
          x={24 + i * 34}
          y="22"
          width="28"
          height="22"
          rx="3"
          fill={i % 2 ? gold : '#e8a2a2'}
          stroke={darkBrown}
          strokeWidth="2"
        />
      ))}
    </>
  );
}

function Parcel({
  x,
  y,
  w,
  label,
  color = '#c98a3d',
}: {
  x: number;
  y: number;
  w: number;
  label: string;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x={-w / 2}
        y={-w / 2}
        width={w}
        height={w}
        rx="5"
        fill={color}
        stroke={darkBrown}
        strokeWidth="3"
      />
      <path
        d={`M0 ${-w / 2}v${w}M${-w / 2} 0h${w}`}
        stroke={darkBrown}
        strokeWidth="2.5"
      />
      <rect
        x="-34"
        y="-14"
        width="68"
        height="28"
        rx="4"
        fill="#fff"
        stroke={ink}
        strokeWidth="2"
      />
      <Label x={0} y={6} size={16}>
        {label}
      </Label>
    </g>
  );
}

function ColumnBoard({
  top,
  bottom,
  sign,
  setup,
  note,
}: {
  top: string;
  bottom: string;
  sign: string;
  setup: SceneProps['setup'];
  note: string;
}) {
  const digits = [setup.hundreds, setup.tens, setup.ones];
  return (
    <g>
      <rect
        x="150"
        y="52"
        width="210"
        height="142"
        rx="10"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
      {['100s', '10s', '1s'].map((h, i) => (
        <Label key={h} x={205 + i * 55} y={76} size={15} fill={blue}>
          {h}
        </Label>
      ))}
      <Label x={168} y={108} size={22}>
        {sign}
      </Label>
      {[top, bottom].map((row, r) =>
        row
          .padStart(3, ' ')
          .split('')
          .map((d, i) => (
            <Label
              key={`${r}-${i}`}
              x={205 + i * 55}
              y={104 + r * 34}
              size={26}
            >
              {d.trim() || '·'}
            </Label>
          )),
      )}
      <path d="M168 146h176" stroke={ink} strokeWidth="3" />
      {digits.map((d, i) => (
        <g key={i}>
          <rect
            x={182 + i * 55}
            y="152"
            width="46"
            height="36"
            rx="6"
            fill="#fdf3d8"
            stroke={gold}
            strokeWidth="3"
          />
          <Label x={205 + i * 55} y={178} size={24}>
            {String(d ?? 0)}
          </Label>
        </g>
      ))}
      <Label x={255} y={218} size={15}>
        {note}
      </Label>
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const g = level.goal;
  if (level.mode === 'parcels') {
    const groups = [
      {
        n: clamp(Number(setup.small), 0, 4),
        label: '120 g',
        color: '#e8a2a2',
        size: 52,
      },
      {
        n: clamp(Number(setup.medium), 0, 4),
        label: '200 g',
        color: '#c98a3d',
        size: 62,
      },
      {
        n: clamp(Number(setup.large), 0, 4),
        label: '320 g',
        color: '#8fb573',
        size: 74,
      },
    ];
    let slot = 0;
    return (
      <>
        <Room />
        <rect x="36" y="150" width="408" height="14" fill={darkBrown} />
        <Label x={240} y={44} size={18}>
          {`Van shelf: exactly ${g.target} g`}
        </Label>
        {groups.map((grp, gi) =>
          list(grp.n).map((i) => {
            const x = 82 + slot++ * 58;
            return (
              <Parcel
                key={`${gi}-${i}`}
                x={x}
                y={150 - grp.size / 2}
                w={grp.size}
                label={grp.label}
                color={grp.color}
              />
            );
          }),
        )}
        <Mole x={54} y={206} />
        <Label x={278} y={238} size={17}>
          {tested
            ? `Your load: ${parcelTotal(setup)} g`
            : `${setup.small} small, ${setup.medium} medium, ${setup.large} large`}
        </Label>
      </>
    );
  }
  if (level.mode === 'design-parcels') {
    const first = Number(setup.first);
    const second = Number(setup.second);
    return (
      <>
        <Room />
        <Label x={240} y={44} size={18}>
          Design a pair totalling 700 g
        </Label>
        <Parcel
          x={140}
          y={128}
          w={56 + first / 12}
          label={`${first} g`}
          color="#e8a2a2"
        />
        <Parcel
          x={340}
          y={128}
          w={56 + second / 12}
          label={`${second} g`}
          color="#8fb573"
        />
        <Mole x={54} y={206} />
        <Label x={278} y={238} size={17}>
          {tested
            ? `Together: ${first + second} g`
            : 'One at least 200 g heavier'}
        </Label>
      </>
    );
  }
  if (level.mode === 'missing') {
    const change = g.kind === 'change';
    return (
      <>
        <Room />
        <Parcel
          x={82}
          y={104}
          w={92}
          label={change ? `QAR ${g.known}` : `${g.known} g`}
        />
        <Label x={82} y={172} size={15}>
          {change ? 'Parcel price' : 'Known parcel'}
        </Label>
        <ColumnBoard
          top={String(g.total)}
          bottom={String(g.known)}
          sign="−"
          setup={setup}
          note={
            change
              ? `Change from QAR ${g.total}`
              : `Whole ${g.total} g, find the missing part`
          }
        />
        <Mole x={428} y={206} />
        <Label x={120} y={238} size={15}>
          {tested ? 'Check: add back' : 'Whole − known = ?'}
        </Label>
      </>
    );
  }
  const isAdd = level.mode === 'add';
  return (
    <>
      <Room />
      <Parcel x={78} y={86} w={84} label={`${g.a} g`} />
      <Parcel x={78} y={168} w={72} label={`${g.b} g`} color="#8fb573" />
      <ColumnBoard
        top={String(g.a)}
        bottom={String(g.b)}
        sign={isAdd ? '+' : '−'}
        setup={setup}
        note={
          isAdd
            ? `Regrouping: ${String(setup.regroup).replaceAll('-', ' ')}`
            : `Exchange: ${String(setup.exchange).replaceAll('-', ' ')}`
        }
      />
      <Mole x={428} y={206} />
    </>
  );
}

export function model({ level, setup }: ModelProps) {
  const { solids, box, ball, disc } = bench();
  // Counter, shelves and till.
  box(0, 0.45, 0.35, 4.4, 0.9, 1.1, '#a9743f');
  box(0, 0.95, 0.35, 4.6, 0.12, 1.3, '#6b4423');
  box(-1.5, 1.7, -0.75, 2.6, 0.1, 0.7, '#6b4423');
  box(1.55, 1.7, -0.75, 1.7, 0.1, 0.7, '#6b4423');
  box(1.7, 1.25, 0.45, 0.8, 0.5, 0.7, '#2f6f8f');
  ball(1.7, 1.62, 0.45, 0.22, 0.22, 0.22, '#f2c14e', { glow: 0.3 });
  for (let i = 0; i < 5; i++)
    box(
      -2.4 + i * 0.55,
      1.95,
      -0.75,
      0.42,
      0.42,
      0.42,
      i % 2 ? '#c98a3d' : '#8fb573',
    );
  const parcel = (x: number, size: number, color: string) => {
    box(x, 1.01 + size / 2, 0.35, size, size, size, color);
    box(
      x,
      1.01 + size / 2,
      0.35,
      size * 1.02,
      size * 0.18,
      size * 1.02,
      '#6b4423',
    );
  };
  if (level.mode === 'parcels') {
    const groups: Array<[number, number, string]> = [
      [clamp(Number(setup.small) || 0, 0, 4), 0.42, '#e8a2a2'],
      [clamp(Number(setup.medium) || 0, 0, 4), 0.55, '#c98a3d'],
      [clamp(Number(setup.large) || 0, 0, 4), 0.72, '#8fb573'],
    ];
    let slot = 0;
    for (const [n, size, color] of groups)
      for (let i = 0; i < n; i++) parcel(-1.9 + slot++ * 0.62, size, color);
  } else if (level.mode === 'design-parcels') {
    parcel(
      -1.1,
      0.35 + clamp(Number(setup.first) || 0, 0, 600) / 900,
      '#e8a2a2',
    );
    parcel(
      0.55,
      0.35 + clamp(Number(setup.second) || 0, 0, 600) / 900,
      '#8fb573',
    );
  } else {
    const g = level.goal;
    const a = clamp(Number(g.a ?? g.total) || 0, 0, 1000);
    const b = clamp(Number(g.b ?? g.known) || 0, 0, 1000);
    parcel(-1.55, 0.4 + a / 1600, '#c98a3d');
    parcel(-0.55, 0.4 + b / 1600, '#8fb573');
    // Answer digit stacks: hundreds, tens, ones as stamp piles.
    const digits = [setup.hundreds, setup.tens, setup.ones].map((d) =>
      clamp(Math.round(Number(d)) || 0, 0, 9),
    );
    digits.forEach((d, k) => {
      for (let i = 0; i < d; i++)
        disc(
          0.55 + k * 0.5,
          1.06 + i * 0.09,
          0.75,
          0.36,
          0.07,
          0.36,
          ['#2f6f8f', '#f2c14e', '#c0392b'][k],
        );
    });
  }
  return {
    solids,
    lighting: 'studio' as const,
    sky: '#f3e2c2',
    horizon: '#e8cfa0',
    distance: 6.4,
    focus: [0, 0.9, 0] as const,
  };
}
