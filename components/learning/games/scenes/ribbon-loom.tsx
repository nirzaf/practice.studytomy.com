import type { ReactNode } from 'react';
import {
  BAND_NAMES,
  bandLengths,
  bandsOf,
  loomData,
  ratioText,
  targetLengths,
  termKey,
  type Band,
  type LoomData,
} from '@/lib/games/ribbon-loom';
import type { Model3D, Solid } from '@/lib/three-d/model';
import { ink, wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import { Shadow, Tab, box3, useSvgId } from './grade7-kit';

const FILL: Readonly<Record<Band, string>> = {
  A: '#e9a23b',
  B: '#3f7cc4',
  C: '#f3e6c4',
};
const EDGE: Readonly<Record<Band, string>> = {
  A: '#9a5d12',
  B: '#1d4f8a',
  C: '#a8956a',
};
const miss = '#c2410c';
const wood = '#8b5a33';
const LEFT = 92;
const RIGHT = 466;

/** One fixed scale per level, so every row can be compared by eye. */
function scaleFor(data: LoomData) {
  const span =
    data.mode === 'card'
      ? data.lengths.reduce((a, b) => a + b, 0)
      : data.mode === 'cut'
        ? data.stock
        : targetLengths(data).reduce((a, b) => a + b, 0);
  return Math.min(18, 320 / span);
}

function Patterns({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6ead6" />
        <stop offset="1" stopColor="#e8d3b2" />
      </linearGradient>
      <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#a8714a" />
        <stop offset="1" stopColor="#7a4a28" />
      </linearGradient>
      <pattern
        id={`${id}-A`}
        width="8"
        height="8"
        patternUnits="userSpaceOnUse"
      >
        <rect width="8" height="8" fill={FILL.A} />
        <circle cx="2" cy="2" r="1.3" fill="#fff4dc" />
        <circle cx="6" cy="6" r="1.3" fill="#fff4dc" />
      </pattern>
      <pattern
        id={`${id}-B`}
        width="12"
        height="8"
        patternUnits="userSpaceOnUse"
      >
        <rect width="12" height="8" fill={FILL.B} />
        <path
          d="M0 4 q3 -3 6 0 t6 0"
          fill="none"
          stroke="#cfe3fb"
          strokeWidth="1.2"
        />
      </pattern>
      <pattern
        id={`${id}-C`}
        width="8"
        height="8"
        patternUnits="userSpaceOnUse"
      >
        <rect width="8" height="8" fill={FILL.C} />
        <path d="M0 0 L8 8 M8 0 L0 8" stroke="#c7b48a" strokeWidth="0.9" />
      </pattern>
      <pattern
        id={`${id}-weave`}
        width="6"
        height="4"
        patternUnits="userSpaceOnUse"
      >
        <path d="M0 0.5 H6" stroke="#000000" strokeWidth="0.6" opacity="0.12" />
        <path d="M0 0 V4" stroke="#ffffff" strokeWidth="0.8" opacity="0.18" />
      </pattern>
    </defs>
  );
}

function Workshop({ id, children }: { id: string; children: ReactNode }) {
  return (
    <>
      <rect width="480" height="260" fill={`url(#${id}-wall)`} />
      {/* A window throws a soft patch of light on the wall. */}
      <path d="M380 0 h70 l-30 70 h-70z" fill="#ffffff" opacity="0.35" />
      <rect x="0" y="236" width="480" height="24" fill={`url(#${id}-wood)`} />
      <rect x="0" y="236" width="480" height="3" fill="#5c361b" opacity="0.4" />
      {/* Spare bobbins on a peg rail. */}
      <rect x="10" y="12" width="70" height="5" rx="2" fill={wood} />
      {(['A', 'B', 'C'] as const).map((band, i) => (
        <g key={band} transform={`translate(${22 + i * 22} 30)`}>
          <rect
            x="-6"
            y="-11"
            width="12"
            height="22"
            rx="3"
            fill={`url(#${id}-${band})`}
            stroke={EDGE[band]}
          />
          <rect x="-8" y="-13" width="16" height="3" rx="1" fill={wood} />
          <rect x="-8" y="10" width="16" height="3" rx="1" fill={wood} />
        </g>
      ))}
      {children}
    </>
  );
}

function RowLabel({ y, text, sub }: { y: number; text: string; sub?: string }) {
  return (
    <g>
      <text
        x={LEFT - 8}
        y={y + (sub ? -1 : 4)}
        textAnchor="end"
        fontSize="11"
        fontWeight="800"
        fill={ink}
      >
        {text}
      </text>
      {sub && (
        <text
          x={LEFT - 8}
          y={y + 11}
          textAnchor="end"
          fontSize="9"
          fill="#5b6b78"
        >
          {sub}
        </text>
      )}
    </g>
  );
}

/** A woven strip: one patterned run per band, drawn end to end from the left edge. */
function Strip({
  id,
  y,
  bands,
  lengths,
  px,
  height = 24,
  frayed,
  labels = true,
  dim,
}: {
  id: string;
  y: number;
  bands: readonly Band[];
  lengths: readonly number[];
  px: number;
  height?: number;
  frayed?: Band;
  labels?: boolean;
  dim?: boolean;
}) {
  let x = LEFT;
  const limit = RIGHT - LEFT;
  return (
    <g opacity={dim ? 0.55 : 1}>
      <Shadow dy={3} opacity={0.14}>
        <rect
          x={LEFT}
          y={y}
          width={Math.min(limit, lengths.reduce((a, b) => a + b, 0) * px)}
          height={height}
          rx="3"
        />
      </Shadow>
      {bands.map((band, i) => {
        const w = lengths[i] * px;
        const start = x;
        x += w;
        if (start - LEFT >= limit) return null;
        const shown = Math.min(w, LEFT + limit - start);
        return (
          <g key={band}>
            <rect
              x={start}
              y={y}
              width={shown}
              height={height}
              fill={`url(#${id}-${band})`}
              stroke={EDGE[band]}
              strokeWidth="1.2"
            />
            <rect
              x={start}
              y={y}
              width={shown}
              height={height}
              fill={`url(#${id}-weave)`}
            />
            {frayed === band && (
              <path
                d={`M${start} ${y} l-3 4 l3 4 l-3 4 l3 4 l-3 4 l3 4 M${start + shown} ${y} l3 4 l-3 4 l3 4 l-3 4 l3 4 l-3 4`}
                fill="none"
                stroke={EDGE[band]}
                strokeWidth="1.2"
              />
            )}
            {labels && shown > 22 && (
              <Tab
                x={start + shown / 2}
                y={y + height / 2}
                text={`${lengths[i]}`}
                fill="rgba(23,43,58,0.78)"
                size={9}
                padding={3}
              />
            )}
          </g>
        );
      })}
      {x - LEFT > limit && (
        <g>
          <path
            d={`M${RIGHT} ${y - 2} l8 ${height / 2 + 2} l-8 ${height / 2 + 2}`}
            fill={miss}
            opacity="0.85"
          />
          <Tab
            x={RIGHT - 18}
            y={y - 8}
            text="past the frame"
            fill={miss}
            size={8}
            padding={3}
          />
        </g>
      )}
    </g>
  );
}

function Ruler({ y, px }: { y: number; px: number }) {
  const ticks = Math.floor((RIGHT - LEFT) / px);
  const every = px >= 12 ? 1 : px >= 7 ? 2 : 5;
  return (
    <g>
      <rect
        x={LEFT - 4}
        y={y}
        width={RIGHT - LEFT + 8}
        height="16"
        rx="3"
        fill="#f2d79a"
        stroke="#c69c4c"
      />
      {Array.from({ length: ticks + 1 }, (_, cm) => (
        <g key={cm}>
          <line
            x1={LEFT + cm * px}
            y1={y}
            x2={LEFT + cm * px}
            y2={y + (cm % 5 === 0 ? 8 : 4)}
            stroke="#6b4a1c"
            strokeWidth={cm % 5 === 0 ? 1.2 : 0.7}
          />
          {cm % every === 0 && (cm % 5 === 0 || every === 1) && (
            <text
              x={LEFT + cm * px}
              y={y + 14}
              textAnchor="middle"
              fontSize="7"
              fill="#6b4a1c"
            >
              {cm}
            </text>
          )}
        </g>
      ))}
      <text
        x={LEFT - 8}
        y={y + 11}
        textAnchor="end"
        fontSize="8"
        fontWeight="700"
        fill="#6b4a1c"
      >
        cm
      </text>
    </g>
  );
}

const Miss = ({ x, y, h = 30 }: { x: number; y: number; h?: number }) => (
  <rect
    x={x - 8}
    y={y - 6}
    width="16"
    height={h + 12}
    rx="8"
    fill="none"
    stroke={miss}
    strokeWidth="2.4"
    strokeDasharray="4 3"
  />
);

function CardScene({
  id,
  data,
  props,
}: {
  id: string;
  data: Extract<LoomData, { mode: 'card' }>;
  props: SceneProps;
}) {
  const { setup, outcome, supported } = props;
  const bands = bandsOf(data);
  const px = scaleFor(data);
  const made = bandLengths(data, setup);
  const terms = bands.map((band) => Number(setup[termKey(band)]));
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const seams = data.lengths.map((_, i) =>
    data.lengths.slice(0, i + 1).reduce((a, b) => a + b, 0),
  );
  const madeSeams = made.map((_, i) =>
    made.slice(0, i + 1).reduce((a, b) => a + b, 0),
  );
  const firstMiss = madeSeams.findIndex((seam, i) => seam !== seams[i]);
  const unit = Math.min(
    9,
    150 /
      Math.max(
        1,
        terms.reduce((a, b) => a + b, 0),
      ),
  );
  return (
    <g>
      <RowLabel y={66} text="Sample" sub="photograph" />
      <Strip
        id={id}
        y={54}
        bands={bands}
        lengths={data.lengths}
        px={px}
        labels={false}
      />
      {bands.map((band, i) => {
        const start = LEFT + (i ? seams[i - 1] : 0) * px;
        const w = data.lengths[i] * px;
        return (
          <Tab
            key={band}
            x={start + w / 2}
            y={44}
            text={data.labels[i]}
            fill={EDGE[band]}
            size={9}
            padding={3}
          />
        );
      })}
      {supported &&
        (() => {
          const group = Math.round(data.lengths.reduce(gcdStep));
          const marks: number[] = [];
          for (let cm = group; cm < seams[seams.length - 1]; cm += group)
            marks.push(cm);
          return marks.map((cm) => (
            <line
              key={cm}
              x1={LEFT + cm * px}
              y1={50}
              x2={LEFT + cm * px}
              y2={82}
              stroke={ink}
              strokeWidth="1.4"
              strokeDasharray="2 2"
            />
          ));
        })()}
      {/* Reference seams run down through every row. */}
      {seams.slice(0, -1).map((seam) => (
        <line
          key={`seam-${seam}`}
          x1={LEFT + seam * px}
          y1={80}
          x2={LEFT + seam * px}
          y2={186}
          stroke="#5b6b78"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      ))}
      <RowLabel y={112} text="Pocket card" sub={`${terms.join(' ∶ ')}`} />
      <g>
        <rect
          x={LEFT}
          y={98}
          width={terms.reduce((a, b) => a + b, 0) * unit + 12}
          height="28"
          rx="6"
          fill="#ffffff"
          stroke="#d9c9a8"
        />
        {(() => {
          let x = LEFT + 6;
          return bands.map((band, i) =>
            Array.from({ length: terms[i] }, (_, k) => {
              const cell = (
                <rect
                  key={`${band}-${k}`}
                  x={x}
                  y={104}
                  width={unit - 1}
                  height="16"
                  rx="2"
                  fill={`url(#${id}-${band})`}
                  stroke={EDGE[band]}
                  strokeWidth="0.8"
                />
              );
              x += unit;
              return cell;
            }),
          );
        })()}
        <Tab
          x={LEFT + terms.reduce((a, b) => a + b, 0) * unit + 34}
          y={112}
          text={`× ${String(setup.scale)}`}
          fill={ink}
          size={10}
        />
      </g>
      <RowLabel y={160} text="Loom" sub="card × dial" />
      <Strip id={id} y={148} bands={bands} lengths={made} px={px} />
      <Ruler y={196} px={px} />
      {data.labels.some((label) => label.includes('mm')) && (
        <Tab
          x={RIGHT - 52}
          y={226}
          text="10 mm = 1 cm"
          fill="#6b4a1c"
          size={9}
        />
      )}
      {tested && firstMiss >= 0 && (
        <Miss
          x={LEFT + Math.min(madeSeams[firstMiss], (RIGHT - LEFT) / px) * px}
          y={148}
          h={24}
        />
      )}
      {tested && firstMiss < 0 && (
        <Tab
          x={LEFT + 150}
          y={226}
          text="The seams fit. Can the card be smaller?"
          fill={miss}
          size={9}
        />
      )}
      {solved && (
        <Tab
          x={LEFT + 140}
          y={226}
          text={`Smallest card: ${terms.join(' ∶ ')}`}
          fill="#1d6b3a"
          size={10}
        />
      )}
    </g>
  );
}
const gcdStep = (a: number, b: number): number =>
  b === 0 ? a : gcdStep(b, a % b);

function Boat({ x, y, afloat }: { x: number; y: number; afloat: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-11 0 h22 l-5 7 h-12z" fill="#7a4a28" stroke="#4a2c14" />
      <path d="M0 0 V-16 L9 -4z" fill="#ffffff" stroke="#8a9aa6" />
      {afloat && (
        <path
          d="M-16 9 q4 -3 8 0 t8 0 t8 0 t8 0"
          fill="none"
          stroke="#cfe3fb"
          strokeWidth="1.5"
        />
      )}
      <path d="M0 9 V22" stroke={ink} strokeWidth="1" strokeDasharray="2 2" />
    </g>
  );
}

/** A heron standing on the woven bank or in the woven river. */
function Heron({ x, y, wet }: { x: number; y: number; wet: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-2 0 V-14 M3 0 V-14" stroke={ink} strokeWidth="1.4" />
      <ellipse cx="0" cy="-20" rx="9" ry="6" fill="#f4f6f8" stroke={ink} />
      <path
        d="M6 -22 q6 -8 2 -16"
        fill="none"
        stroke="#f4f6f8"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path d="M6 -22 q6 -8 2 -16" fill="none" stroke={ink} strokeWidth="0.8" />
      <circle cx="8" cy="-39" r="3" fill="#f4f6f8" stroke={ink} />
      <path d="M10 -39 l10 1 l-10 1z" fill="#e0b13c" />
      {wet && (
        <path
          d="M-12 2 q4 -3 8 0 t8 0 t8 0"
          fill="none"
          stroke="#cfe3fb"
          strokeWidth="1.5"
        />
      )}
      {!wet && (
        <path
          d="M-8 2 h16"
          stroke="#9a5d12"
          strokeWidth="2"
          strokeDasharray="1 2"
        />
      )}
    </g>
  );
}

function CutScene({
  id,
  data,
  props,
}: {
  id: string;
  data: Extract<LoomData, { mode: 'cut' }>;
  props: SceneProps;
}) {
  const { setup, outcome, supported, level } = props;
  const bands = bandsOf(data);
  const px = scaleFor(data);
  const made = bandLengths(data, setup);
  const target = targetLengths(data);
  const parts = data.ratio.reduce((a, b) => a + b, 0);
  const gauge = Number(setup.gauge);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const used = made.reduce((a, b) => a + b, 0);
  const showBoxes = level.id.endsWith('-l2') || supported;
  const firstMiss =
    gauge !== data.stock / parts
      ? -1
      : made.findIndex((length, i) => length !== target[i]);
  return (
    <g>
      <RowLabel y={66} text="Roll" sub={`${data.stock} cm`} />
      <rect
        x={LEFT}
        y={54}
        width={data.stock * px}
        height="24"
        rx="4"
        fill="#fffaf0"
        stroke="#bfa77a"
        strokeDasharray="5 3"
      />
      {showBoxes &&
        (() => {
          let x = LEFT;
          return data.ratio.flatMap((term, i) =>
            Array.from({ length: term }, (_, k) => {
              const w = (data.stock / parts) * px;
              const node = (
                <rect
                  key={`${i}-${k}`}
                  x={x + 1.5}
                  y={57}
                  width={w - 3}
                  height="18"
                  rx="3"
                  fill={`url(#${id}-${bands[i]})`}
                  opacity="0.55"
                  stroke={EDGE[bands[i]]}
                  strokeDasharray="2 2"
                />
              );
              x += w;
              return node;
            }),
          );
        })()}
      <Tab
        x={LEFT + data.stock * px + 30}
        y={66}
        text={ratioText(data.ratio)}
        fill={ink}
        size={10}
      />
      <RowLabel y={112} text="Gauge" sub="one part" />
      <rect
        x={LEFT}
        y={102}
        width={Math.max(gauge * px, 3)}
        height="18"
        rx="3"
        fill="#ffffff"
        stroke={ink}
        strokeWidth="1.4"
      />
      {Array.from({ length: gauge + 1 }, (_, cm) => (
        <line
          key={cm}
          x1={LEFT + cm * px}
          y1={102}
          x2={LEFT + cm * px}
          y2={108}
          stroke={ink}
          strokeWidth="0.8"
        />
      ))}
      <text
        x={LEFT + gauge * px + 8}
        y={115}
        fontSize="10"
        fontWeight="700"
        fill={ink}
      >
        {gauge} cm per part
      </text>
      <RowLabel y={160} text="Wound" sub={`${used} of ${data.stock} cm`} />
      <Strip id={id} y={148} bands={bands} lengths={made} px={px} />
      {used < data.stock && (
        <g>
          <rect
            x={LEFT + used * px}
            y={148}
            width={(data.stock - used) * px}
            height="24"
            fill="none"
            stroke="#bfa77a"
            strokeDasharray="3 3"
          />
          <text
            x={LEFT + used * px + ((data.stock - used) * px) / 2}
            y={186}
            textAnchor="middle"
            fontSize="8"
            fill="#6b5a3a"
          >
            still on the bobbin
          </text>
        </g>
      )}
      {data.scene === 'heron' &&
        (() => {
          const at = 14;
          const wet = made[0] < at && at <= made[0] + made[1];
          return <Heron x={LEFT + at * px} y={146} wet={wet} />;
        })()}
      {data.boat !== undefined &&
        (() => {
          const blueStart = made[0];
          const blueEnd = made[0] + made[1];
          return (
            <Boat
              x={LEFT + data.boat * px}
              y={140}
              afloat={blueStart < data.boat && data.boat <= blueEnd}
            />
          );
        })()}
      <Ruler y={196} px={px} />
      {tested && (
        <Miss
          x={
            LEFT +
            (firstMiss < 0
              ? gauge
              : Math.min(
                  made.slice(0, firstMiss + 1).reduce((a, b) => a + b, 0),
                  (RIGHT - LEFT) / px,
                )) *
              px
          }
          y={firstMiss < 0 ? 102 : 148}
          h={firstMiss < 0 ? 18 : 24}
        />
      )}
      {solved && (
        <Tab
          x={LEFT + 130}
          y={228}
          text={`${parts} parts of ${gauge} cm`}
          fill="#1d6b3a"
          size={10}
        />
      )}
    </g>
  );
}

function RestoreScene({
  id,
  data,
  props,
}: {
  id: string;
  data: Extract<LoomData, { mode: 'restore' }>;
  props: SceneProps;
}) {
  const { setup, outcome, supported } = props;
  const bands = bandsOf(data);
  const px = scaleFor(data);
  const made = bandLengths(data, setup);
  const target = targetLengths(data);
  const frame = Number(setup.frame);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const knownIndex = bands.indexOf(data.known);
  const part = data.knownLength / data.ratio[knownIndex];
  const firstMiss = made.findIndex((length, i) => length !== target[i]);
  return (
    <g>
      <RowLabel y={62} text="Photo" sub="design label" />
      <g transform={`translate(${LEFT} 44)`}>
        <rect width="200" height="34" rx="6" fill="#ffffff" stroke="#d9c9a8" />
        {bands.map((band, i) => (
          <g key={band} transform={`translate(${10 + i * 62} 8)`}>
            <rect
              width="18"
              height="18"
              rx="3"
              fill={`url(#${id}-${band})`}
              stroke={EDGE[band]}
            />
            <text x="24" y="14" fontSize="12" fontWeight="800" fill={ink}>
              {band} {data.ratio[i]}
            </text>
          </g>
        ))}
      </g>
      <Tab
        x={LEFT + 250}
        y={61}
        text={`${bands.join(' ∶ ')} = ${ratioText(data.ratio)}`}
        fill={ink}
        size={10}
      />
      <RowLabel
        y={150}
        text="Loom"
        sub={`${BAND_NAMES[data.known]} survived`}
      />
      {/* The frame is drawn round the strip from its left edge. */}
      <rect
        x={LEFT - 6}
        y={124}
        width={Math.min(frame * px, RIGHT - LEFT + 4) + 12}
        height="52"
        rx="5"
        fill="none"
        stroke={`url(#${id}-wood)`}
        strokeWidth="8"
      />
      <Tab
        x={LEFT + Math.min(frame * px, RIGHT - LEFT) / 2}
        y={114}
        text={`frame ${frame} cm`}
        fill={wood}
        size={9}
      />
      <Strip
        id={id}
        y={138}
        bands={bands}
        lengths={made}
        px={px}
        frayed={data.known}
      />
      {supported &&
        bands.map((band, i) => {
          const start = made.slice(0, i).reduce((a, b) => a + b, 0);
          return Array.from({ length: data.ratio[i] }, (_, k) => (
            <rect
              key={`${band}-${k}`}
              x={LEFT + (start + k * part) * px + 1}
              y={140}
              width={part * px - 2}
              height="20"
              rx="2"
              fill="#ffffff"
              opacity="0.28"
              stroke={ink}
              strokeDasharray="2 2"
            />
          ));
        })}
      <Ruler y={196} px={px} />
      {tested && firstMiss >= 0 && (
        <Miss
          x={
            LEFT +
            Math.min(
              made.slice(0, firstMiss + 1).reduce((a, b) => a + b, 0),
              (RIGHT - LEFT) / px,
            ) *
              px
          }
          y={138}
          h={24}
        />
      )}
      {tested && firstMiss < 0 && (
        <Miss
          x={LEFT + Math.min(frame, (RIGHT - LEFT) / px) * px}
          y={124}
          h={52}
        />
      )}
      {solved && (
        <Tab
          x={LEFT + 150}
          y={228}
          text={`${part} cm in every part`}
          fill="#1d6b3a"
          size={10}
        />
      )}
    </g>
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('loom');
  const data = loomData(props.level);
  return (
    <g>
      <Patterns id={id} />
      <Workshop id={id}>
        {data.mode === 'card' && (
          <CardScene id={id} data={data} props={props} />
        )}
        {data.mode === 'cut' && <CutScene id={id} data={data} props={props} />}
        {data.mode === 'restore' && (
          <RestoreScene id={id} data={data} props={props} />
        )}
      </Workshop>
    </g>
  );
}

/* ---------- 3D ---------- */

const COLOURS3: Readonly<Record<Band, string>> = {
  A: '#e9a23b',
  B: '#3f7cc4',
  C: '#efe0b8',
};

function strip3(
  bands: readonly Band[],
  lengths: readonly number[],
  scale: number,
  z: number,
  y: number,
  height = 0.06,
): Solid[] {
  const solids: Solid[] = [];
  let x = -1.6;
  bands.forEach((band, i) => {
    const w = Math.min(lengths[i] * scale, Math.max(0, 1.75 - x));
    if (w > 0)
      solids.push(box3([x + w / 2, y, z], [w, height, 0.32], COLOURS3[band]));
    x += lengths[i] * scale;
  });
  return solids;
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = loomData(level);
  const bands = bandsOf(data);
  const made = bandLengths(data, setup);
  const span =
    data.mode === 'card'
      ? data.lengths.reduce((a, b) => a + b, 0)
      : data.mode === 'cut'
        ? data.stock
        : targetLengths(data).reduce((a, b) => a + b, 0);
  const scale = 2.6 / span;
  const solids: Solid[] = [
    // The loom: two beams and two side posts on a table.
    box3([0, -0.08, 0.1], [3.8, 0.1, 1.6], '#7a4a28'),
    box3([0, 0.08, -0.55], [3.6, 0.1, 0.1], '#a8714a'),
    box3([0, 0.08, 0.75], [3.6, 0.1, 0.1], '#a8714a'),
    box3([-1.8, 0.2, 0.1], [0.1, 0.4, 1.4], '#8b5a33'),
    box3([1.8, 0.2, 0.1], [0.1, 0.4, 1.4], '#8b5a33'),
  ];
  if (data.mode === 'card')
    solids.push(...strip3(bands, data.lengths, scale, -0.25, 0.02, 0.04));
  if (data.mode === 'cut')
    solids.push(
      box3(
        [-1.6 + (data.stock * scale) / 2, 0.0, -0.25],
        [data.stock * scale, 0.02, 0.32],
        '#fffaf0',
      ),
    );
  if (data.mode === 'restore')
    solids.push(
      box3(
        [-1.6 + (Number(setup.frame) * scale) / 2, 0.02, 0.25],
        [Math.min(Number(setup.frame) * scale, 3.4) + 0.12, 0.05, 0.5],
        '#5c361b',
        {
          clear: 0.4,
        },
      ),
    );
  solids.push(...strip3(bands, made, scale, 0.25, 0.06));
  if (data.mode === 'cut' && data.boat !== undefined) {
    const x = -1.6 + data.boat * scale;
    solids.push(box3([x, 0.15, 0.25], [0.18, 0.06, 0.1], '#7a4a28'), {
      shape: 'cone',
      at: [x, 0.28, 0.25],
      size: [0.12, 0.2, 0.02],
      color: '#ffffff',
    });
  }
  if (outcome === 'solved')
    solids.push(
      box3([0, 0.5, -0.6], [0.5, 0.35, 0.03], COLOURS3.B, { glow: 0.3 }),
    );
  return { solids, focus: [0, 0.1, 0.1], distance: 3.8, sky: '#f1e2c9' };
}
