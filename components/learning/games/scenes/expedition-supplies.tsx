import { OP_SYMBOL, expeditionEquation } from '@/lib/games/expedition-supplies';
import type { Model3D, Solid } from '@/lib/three-d/model';
import {
  Label,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Outdoor } from './backdrops';

const canvas = '#e07a3f';
const teal = '#147689';

function Tent({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M-46 34L0-38L46 34Z"
        fill={canvas}
        stroke="#8a4a1d"
        strokeWidth="3"
      />
      <path d="M-15 34L0-8L15 34Z" fill="#5b3a1e" />
      <path d="M0-38v-14" stroke={ink} strokeWidth="3" />
      <path d="M0-52l20 6-20 6z" fill="#c94f30" />
    </g>
  );
}

function Pack({ x, y, kind }: { x: number; y: number; kind: 'oat' | 'date' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="-24"
        y="-17"
        width="48"
        height="34"
        rx="6"
        fill={kind === 'oat' ? '#f2c14e' : '#8a5a7a'}
        stroke={ink}
        strokeWidth="2"
      />
      <path d="M-24-5h48" stroke={ink} strokeWidth="2" strokeDasharray="5 4" />
      <Label x={0} y={12} size={15} fill={kind === 'oat' ? ink : '#ffffff'}>
        {kind === 'oat' ? 'OAT' : 'DATE'}
      </Label>
    </g>
  );
}

/** Every crate is drawn, in fives and tens, so the picture can be counted. */
function CrateDots({ count, y }: { count: number; y: number }) {
  const shown = Math.min(Math.max(count, 0), 100);
  const perRow = shown > 60 ? 20 : 10;
  const step = shown > 60 ? 13 : shown > 30 ? 13 : 17;
  const width = perRow * step + (perRow / 5 - 1) * 5;
  return (
    <g>
      {list(shown).map((i) => {
        const col = i % perRow;
        return (
          <rect
            key={i}
            x={240 - width / 2 + col * step + Math.floor(col / 5) * 5}
            y={y + Math.floor(i / perRow) * step}
            width={step - 3}
            height={step - 3}
            rx="2.5"
            fill={Math.floor(i / 10) % 2 ? teal : '#f2c14e'}
            stroke={ink}
            strokeWidth="1"
          />
        );
      })}
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.mode === 'plan' || level.mode === 'design-plan') {
    const oat = Number(setup.oatPacks);
    const date = Number(setup.datePacks);
    const bars = 4 * oat + 6 * date;
    const target = level.mode === 'plan' ? 30 : 42;
    const budget = level.mode === 'plan' ? 42 : 57;
    return (
      <>
        <Outdoor look="camp" horizon={196} />
        <Tent x={58} y={150} s={0.85} />
        <Label x={270} y={32} size={17}>
          {`Need ${target} bars · at most QAR ${budget}`}
        </Label>
        <Label x={205} y={62} size={16}>
          {`Oat packs: ${oat} (4 bars, QAR 5)`}
        </Label>
        {list(Math.min(oat, 10)).map((i) => (
          <Pack
            key={`o${i}`}
            x={112 + (i % 5) * 56}
            y={92 + Math.floor(i / 5) * 42}
            kind="oat"
          />
        ))}
        <Label x={205} y={182} size={16}>
          {`Date packs: ${date} (6 bars, QAR 9)`}
        </Label>
        {list(date).map((i) => (
          <Pack
            key={`d${i}`}
            x={112 + i * (date > 5 ? 34 : 56)}
            y={212}
            kind="date"
          />
        ))}
        <Label x={430} y={110} size={16}>
          {`Spend`}
        </Label>
        <Label x={430} y={134} size={17}>
          {`QAR ${setup.spend}`}
        </Label>
        <Label x={430} y={196} size={16}>
          {tested ? `${bars} bars` : 'Count bars'}
        </Label>
        <Label x={430} y={220} size={15}>
          {tested ? `of ${target}` : 'after testing'}
        </Label>
      </>
    );
  }
  const g = level.goal;
  const amount =
    level.mode === 'choose'
      ? Number(setup.result)
      : level.mode === 'missing'
        ? Number(setup.missing)
        : Number(setup.final);
  const heading =
    level.mode === 'choose'
      ? `${g.x} ${OP_SYMBOL[String(setup.op)] ?? '?'} ${g.y}`
      : level.mode === 'missing'
        ? 'Find the missing number □'
        : `Two steps: ${OP_SYMBOL[String(setup.op1)] ?? '?'} then ${OP_SYMBOL[String(setup.op2)] ?? '?'}`;
  return (
    <>
      <Outdoor look="camp" horizon={196} sun={[442, 32]} />
      <Tent x={66} y={148} />
      <Tent x={414} y={156} s={0.75} />
      <rect
        x="112"
        y="44"
        width="256"
        height="72"
        rx="10"
        fill="#fffdf4"
        stroke={teal}
        strokeWidth="3"
      />
      <Label x={240} y={74} size={18}>
        {heading}
      </Label>
      <Label x={240} y={102} size={16}>
        {expeditionEquation(level, setup)}
      </Label>
      <Label x={240} y={140} size={16}>
        {`Your amount: ${amount}`}
      </Label>
      <CrateDots count={amount} y={148} />
      <Label x={240} y={242} size={16}>
        {tested
          ? 'Noor checks the board against the story'
          : 'Choose carefully, then check the supplies'}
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

  box(0, -0.06, 0, 5, 0.12, 3.4, '#a8c686');
  // Tent: a three-sided prism and a flag.
  solids.push({
    shape: 'cylinder',
    at: [-1.75, 0.48, -0.75],
    size: [1.25, 1.5, 1.05],
    color: canvas,
    sides: 3,
    turn: [90, 0, 0],
  });
  box(-1.75, 1.28, -0.75, 0.045, 0.55, 0.045, '#5b3a1e');
  box(-1.6, 1.46, -0.75, 0.34, 0.18, 0.03, '#c94f30');

  if (level.mode === 'plan' || level.mode === 'design-plan') {
    const oat = Math.min(
      Math.max(Math.round(Number(setup.oatPacks)) || 0, 0),
      10,
    );
    const date = Math.min(
      Math.max(Math.round(Number(setup.datePacks)) || 0, 0),
      10,
    );
    for (let i = 0; i < oat; i++)
      box(
        -0.85 + (i % 5) * 0.42,
        0.18 + Math.floor(i / 5) * 0.34,
        0.55,
        0.38,
        0.3,
        0.5,
        '#f2c14e',
      );
    for (let i = 0; i < date; i++)
      box(
        -0.85 + (i % 5) * 0.42,
        0.18 + Math.floor(i / 5) * 0.34,
        1.2,
        0.38,
        0.3,
        0.5,
        '#8a5a7a',
      );
    const bars = Math.min(4 * oat + 6 * date, 60);
    for (let i = 0; i < bars; i++)
      box(
        1.05 + (i % 10) * 0.13,
        0.1 + Math.floor(i / 10) * 0.13,
        -0.5,
        0.11,
        0.1,
        0.34,
        i % 2 ? teal : '#f2c14e',
      );
  } else {
    const amountRaw =
      level.mode === 'choose'
        ? Number(setup.result)
        : level.mode === 'missing'
          ? Number(setup.missing)
          : Number(setup.final);
    const amount = Math.min(Math.max(Math.round(amountRaw) || 0, 0), 72);
    for (let i = 0; i < amount; i++)
      box(
        -0.7 + (i % 12) * 0.24,
        0.16 + Math.floor(i / 24) * 0.32,
        0.15 + Math.floor((i % 24) / 12) * 0.55,
        0.21,
        0.28,
        0.42,
        i % 2 ? teal : '#f2c14e',
      );
    // Checklist board.
    box(1.85, 0.85, -0.85, 0.85, 1.15, 0.08, '#fffdf4');
    box(1.85, 1.5, -0.85, 0.5, 0.12, 0.1, teal);
    box(1.55, 0.22, -0.85, 0.08, 0.45, 0.08, '#5b3a1e');
    box(2.15, 0.22, -0.85, 0.08, 0.45, 0.08, '#5b3a1e');
  }
  return {
    solids: solids.slice(0, 200),
    focus: [0, 0.4, 0],
    distance: 5.8,
    sky: '#bfe3f2',
    horizon: '#eaf6df',
    lighting: 'day',
  };
}
