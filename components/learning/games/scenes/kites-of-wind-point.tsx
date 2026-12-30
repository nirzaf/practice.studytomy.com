import { useState } from 'react';
import {
  GUIDES,
  capMiddle,
  foldPoint,
  guideKey,
  guideWorks,
  kiteData,
  pinKeys,
  pinTarget,
  ringAt,
  seamCrease,
  seamMoving,
  seamProblem,
  strayCorner,
  SEAM_KEYS,
  SEAM_LINES,
  type GuideFrame,
  type GuideName,
  type KiteData,
  type Point,
} from '@/lib/games/kites-of-wind-point';
import type { Model3D, Solid } from '@/lib/three-d/model';
import { ink, wasTested, type ModelProps, type SceneProps } from '../scene-kit';
import {
  Shadow,
  Tab,
  ball3,
  bar,
  box3,
  disc3,
  ring3,
  useSvgId,
} from './grade7-kit';

const linen = '#f7f0e2';
const gridLine = '#cbbd9e';
const brass = '#b7791f';
const coral = '#e76f51';
const saffron = '#f4a261';
const teal = '#2a9d8f';
const indigo = '#3d5a80';
const berry = '#9b2c4f';
const miss = '#c2410c';
const KITE_COLOURS = [
  coral,
  teal,
  saffron,
  indigo,
  berry,
  '#e9c46a',
  '#577590',
  '#d1495b',
];

interface Frame {
  readonly x: number;
  readonly y: number;
  readonly cell: number;
}
const at = (frame: Frame, [c, r]: Point) =>
  [frame.x + c * frame.cell, frame.y + r * frame.cell] as const;
const pathOf = (frame: Frame, points: readonly Point[], close = true) =>
  points.map((p, i) => `${i ? 'L' : 'M'}${at(frame, p).join(' ')}`).join('') +
  (close ? 'z' : '');

const GUIDE_ENDS: Readonly<Record<GuideName, readonly [Point, Point]>> = {
  V: [
    [4, 0],
    [4, 8],
  ],
  H: [
    [0, 4],
    [8, 4],
  ],
  D: [
    [0, 0],
    [8, 8],
  ],
  U: [
    [0, 8],
    [8, 0],
  ],
};

/** How many samples hang on the cable before this design, and after it if solved. */
function hung(levelId: string, solved: boolean) {
  const short = levelId.split('-').at(-1) ?? '';
  const base =
    short === 'bonus'
      ? 8
      : short.startsWith('r')
        ? 7
        : Math.max(0, Number(short.slice(1)) - 1);
  return Math.min(8, base + (solved ? 1 : 0));
}

function Sky({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8ec5e8" />
          <stop offset="0.62" stopColor="#d7ebf4" />
          <stop offset="1" stopColor="#fde7c7" />
        </linearGradient>
        <linearGradient id={`${id}-dune`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efcf98" />
          <stop offset="1" stopColor="#d9a35f" />
        </linearGradient>
        <linearGradient id={`${id}-bench`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf6ec" />
          <stop offset="1" stopColor="#efe4cf" />
        </linearGradient>
        <pattern
          id={`${id}-cloth`}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(35)"
        >
          <rect width="8" height="8" fill={coral} />
          <rect width="4" height="8" fill="#ee8a6f" />
        </pattern>
        <pattern
          id={`${id}-cloth2`}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-35)"
        >
          <rect width="8" height="8" fill={teal} />
          <rect width="4" height="8" fill="#47b3a6" />
        </pattern>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-sky)`} />
      <circle cx="420" cy="78" r="22" fill="#fff4d6" opacity="0.85" />
      <path
        d="M0 206 C70 186 120 198 170 210 S300 188 360 202 S440 196 480 188 V260 H0z"
        fill="#9cc7d6"
        opacity="0.7"
      />
      <path
        d="M0 222 C60 204 130 214 190 228 S320 206 390 220 S450 214 480 210 V260 H0z"
        fill={`url(#${id}-dune)`}
      />
      <path
        d="M0 240 C90 228 170 236 240 246 S380 232 480 236 V260 H0z"
        fill="#c98f4f"
        opacity="0.55"
      />
      {/* Wind lines drift across the sky. */}
      <g
        fill="none"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      >
        <path d="M18 92 q22 -8 44 0 t44 0" />
        <path d="M30 120 q18 -6 36 0" />
        <path d="M372 126 q22 -8 44 0 t40 0" />
      </g>
    </>
  );
}

/** The exhibition cable with eight brass clips and the samples hung so far. */
function Cable({ count }: { count: number }) {
  const clips = [24, 56, 88, 120, 360, 392, 424, 456];
  return (
    <g>
      <rect x="6" y="6" width="6" height="30" rx="2" fill="#7a5230" />
      <rect x="468" y="6" width="6" height="30" rx="2" fill="#7a5230" />
      <path
        d="M9 12 Q240 26 471 12"
        fill="none"
        stroke="#5b4636"
        strokeWidth="2"
      />
      {clips.map((x, i) => {
        const y = 12 + 14 * (1 - ((x - 240) / 231) ** 2);
        const filled = i < count;
        const colour = KITE_COLOURS[i % KITE_COLOURS.length];
        return (
          <g key={x} transform={`translate(${x} ${y})`}>
            <rect
              x="-3"
              y="-2"
              width="6"
              height="6"
              rx="1.5"
              fill="#c9a227"
              stroke="#8a6d12"
              strokeWidth="0.8"
            />
            {filled && (
              <g>
                <path
                  d="M0 4 L10 16 L0 32 L-10 16z"
                  fill={colour}
                  stroke="#ffffff"
                  strokeWidth="1.2"
                />
                <path
                  d="M0 4 V32 M-10 16 H10"
                  stroke="#ffffff"
                  strokeWidth="0.8"
                  opacity="0.8"
                />
                <path
                  d="M0 32 q-4 5 0 9 t0 9"
                  fill="none"
                  stroke={colour}
                  strokeWidth="1.4"
                />
                <path
                  d="M-3 40 l3 2 l3 -2"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1"
                />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** The cloth bench and its squared folding frame. */
function Bench({
  frame,
  id,
  name,
}: {
  frame: Frame;
  id: string;
  name?: string;
}) {
  const size = frame.cell * 8;
  const pad = 14;
  return (
    <g>
      <Shadow dy={5}>
        <rect
          x={frame.x - pad}
          y={frame.y - pad - 4}
          width={size + pad * 2}
          height={size + pad * 2 + 4}
          rx="12"
        />
      </Shadow>
      <rect
        x={frame.x - pad}
        y={frame.y - pad - 4}
        width={size + pad * 2}
        height={size + pad * 2 + 4}
        rx="12"
        fill={`url(#${id}-bench)`}
        stroke="#d8c7a6"
      />
      <rect x={frame.x} y={frame.y} width={size} height={size} fill={linen} />
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i}>
          <line
            x1={frame.x + i * frame.cell}
            y1={frame.y}
            x2={frame.x + i * frame.cell}
            y2={frame.y + size}
            stroke={gridLine}
            strokeWidth="1"
          />
          <line
            x1={frame.x}
            y1={frame.y + i * frame.cell}
            x2={frame.x + size}
            y2={frame.y + i * frame.cell}
            stroke={gridLine}
            strokeWidth="1"
          />
          <text
            x={frame.x + i * frame.cell}
            y={frame.y - 5}
            textAnchor="middle"
            fontSize="8"
            fontWeight="700"
            fill="#8a7a5c"
          >
            {i}
          </text>
          <text
            x={frame.x - 6}
            y={frame.y + i * frame.cell + 3}
            textAnchor="end"
            fontSize="8"
            fontWeight="700"
            fill="#8a7a5c"
          >
            {i}
          </text>
        </g>
      ))}
      {name && (
        <Tab
          x={frame.x + size / 2}
          y={frame.y + size + 14}
          text={name}
          fill={indigo}
          size={10}
        />
      )}
    </g>
  );
}

/** Clickable intersections, so a ring or a corner can be placed by tapping. */
function Taps({
  frame,
  onTap,
  only,
}: {
  frame: Frame;
  onTap: (point: Point) => void;
  only?: (point: Point) => boolean;
}) {
  const points: Point[] = [];
  for (let c = 0; c <= 8; c += 1)
    for (let r = 0; r <= 8; r += 1) points.push([c, r]);
  return (
    <g className="ls-game-touch">
      {points
        .filter((p) => !only || only(p))
        .map((p) => {
          const [x, y] = at(frame, p);
          return (
            <circle
              key={p.join()}
              cx={x}
              cy={y}
              r={frame.cell / 2.2}
              fill="transparent"
              onClick={() => onTap(p)}
            />
          );
        })}
    </g>
  );
}

function Pin({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g>
      <circle cx={x} cy={y + 1.5} r="6" fill="#0b1b28" opacity="0.2" />
      <circle
        cx={x}
        cy={y}
        r="6"
        fill={berry}
        stroke="#fff"
        strokeWidth="1.6"
      />
      <circle cx={x - 1.8} cy={y - 1.8} r="1.6" fill="#ffffff" opacity="0.7" />
      {label && (
        <Tab
          x={x - 13}
          y={y - 11}
          text={label}
          fill={berry}
          size={9}
          padding={3}
        />
      )}
    </g>
  );
}

function Ring({
  x,
  y,
  label,
  closed,
}: {
  x: number;
  y: number;
  label: string;
  closed?: boolean;
}) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r="8.5"
        fill={closed ? 'rgba(42,157,143,0.25)' : 'none'}
        stroke={teal}
        strokeWidth="3.2"
      />
      <circle
        cx={x}
        cy={y}
        r="8.5"
        fill="none"
        stroke="#ffffff"
        strokeWidth="0.8"
        opacity="0.8"
      />
      {label && (
        <Tab
          x={x + 13}
          y={y + 12}
          text={label}
          fill={teal}
          size={9}
          padding={3}
        />
      )}
    </g>
  );
}

const MissMarker = ({ x, y }: { x: number; y: number }) => (
  <circle
    cx={x}
    cy={y}
    r="13"
    fill="none"
    stroke={miss}
    strokeWidth="2.5"
    strokeDasharray="4 3"
  />
);

function PinsScene({
  data,
  props,
  id,
}: {
  data: Extract<KiteData, { mode: 'pins' }>;
  props: SceneProps;
  id: string;
}) {
  const { setup, outcome, onSet, supported } = props;
  const frame: Frame = { x: 152, y: 54, cell: 21 };
  const [active, setActive] = useState(0);
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const rings = data.pins.map((pin) => ringAt(setup, pin));
  const targets = data.pins.map((pin) => pinTarget(data, pin.at));
  const first = data.pins.findIndex(
    (_, i) => rings[i].join() !== targets[i].join(),
  );
  const crease: readonly [Point, Point] =
    data.axis === 'col'
      ? [
          [data.crease, 0],
          [data.crease, 8],
        ]
      : [
          [0, data.crease],
          [8, data.crease],
        ];
  const [c1, c2] = crease.map((p) => at(frame, p));
  return (
    <g>
      <Bench frame={frame} id={id} />
      {data.highlight !== undefined && (
        <rect
          x={frame.x - 4}
          y={frame.y + data.highlight * frame.cell - 7}
          width={frame.cell * 8 + 8}
          height="14"
          rx="7"
          fill="#ffd166"
          opacity="0.55"
        />
      )}
      <line
        x1={c1[0]}
        y1={c1[1]}
        x2={c2[0]}
        y2={c2[1]}
        stroke={brass}
        strokeWidth="3"
        strokeDasharray="7 5"
      />
      <Tab
        x={data.axis === 'col' ? c1[0] : c2[0] + 18}
        y={data.axis === 'col' ? frame.y + frame.cell * 8 + 12 : c2[1]}
        text="fold"
        fill={brass}
        size={9}
        padding={3}
      />
      {supported &&
        data.pins.map((pin, i) => {
          const from = at(frame, pin.at);
          const to = at(frame, targets[i]);
          const mid = at(
            frame,
            data.axis === 'col'
              ? [data.crease, pin.at[1]]
              : [pin.at[0], data.crease],
          );
          return (
            <g key={`ruler-${pin.label}`} opacity="0.9">
              <line
                x1={from[0]}
                y1={from[1]}
                x2={mid[0]}
                y2={mid[1]}
                stroke={saffron}
                strokeWidth="7"
                strokeLinecap="round"
                opacity="0.55"
              />
              <line
                x1={mid[0]}
                y1={mid[1]}
                x2={to[0]}
                y2={to[1]}
                stroke={saffron}
                strokeWidth="7"
                strokeLinecap="round"
                opacity="0.35"
                strokeDasharray="2 4"
              />
            </g>
          );
        })}
      {tested && first >= 0 && (
        <g>
          {(() => {
            const from = at(frame, data.pins[first].at);
            const to = at(frame, targets[first]);
            const ring = at(frame, rings[first]);
            return (
              <>
                <line
                  x1={from[0]}
                  y1={from[1]}
                  x2={to[0]}
                  y2={to[1]}
                  stroke={berry}
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  opacity="0.7"
                />
                <circle
                  cx={to[0]}
                  cy={to[1]}
                  r="6"
                  fill={berry}
                  opacity="0.35"
                />
                <MissMarker x={ring[0]} y={ring[1]} />
              </>
            );
          })()}
        </g>
      )}
      {data.pins.map((pin, i) => {
        const [x, y] = at(frame, pin.at);
        const [rx, ry] = at(frame, rings[i]);
        return (
          <g key={pin.label || 'pin'}>
            {solved && (
              <path
                d={`M${x} ${y} Q${(x + rx) / 2 + (data.axis === 'col' ? 0 : 18)} ${(y + ry) / 2 - (data.axis === 'col' ? 18 : 0)} ${rx} ${ry}`}
                fill="none"
                stroke={coral}
                strokeWidth="4"
                strokeLinecap="round"
              />
            )}
            <Pin x={x} y={y} label={pin.label} />
            <Ring x={rx} y={ry} label={pin.label} closed={solved} />
          </g>
        );
      })}
      {!solved && (
        <Taps
          frame={frame}
          onTap={([c, r]) => {
            const keys = pinKeys(
              data.pins[Math.min(active, data.pins.length - 1)],
            );
            onSet(keys.col, c);
            onSet(keys.row, r);
          }}
        />
      )}
      {/* The ring picker and the live addresses. */}
      <g transform="translate(358 70)">
        <rect
          width="108"
          height={44 + data.pins.length * 40}
          rx="12"
          fill="#ffffff"
          opacity="0.88"
          stroke="#e5dccb"
        />
        <text
          x="54"
          y="20"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill={ink}
        >
          Tap the grid to move
        </text>
        {data.pins.map((pin, i) => {
          const chosen = i === Math.min(active, data.pins.length - 1);
          return (
            <g
              key={pin.label || 'only'}
              transform={`translate(8 ${32 + i * 40})`}
              className="ls-game-touch"
              onClick={() => setActive(i)}
            >
              <rect
                width="92"
                height="34"
                rx="10"
                fill={chosen ? '#e0f2ef' : '#f7f3ea'}
                stroke={chosen ? teal : '#e5dccb'}
                strokeWidth={chosen ? 2 : 1}
              />
              <circle
                cx="16"
                cy="17"
                r="7"
                fill="none"
                stroke={teal}
                strokeWidth="3"
              />
              <text x="30" y="14" fontSize="10" fontWeight="700" fill={ink}>
                {pin.label ? `Ring ${pin.label}` : 'Ring'}
              </text>
              <text x="30" y="27" fontSize="10" fill="#4b5d6b">
                ({rings[i][0]}, {rings[i][1]})
              </text>
            </g>
          );
        })}
      </g>
    </g>
  );
}

function GuideLines({
  frame,
  frameData,
  setup,
  tested,
  solved,
}: {
  frame: Frame;
  frameData: GuideFrame;
  setup: SceneProps['setup'];
  tested: boolean;
  solved: boolean;
}) {
  const laid = GUIDES.filter(
    (guide) => setup[guideKey(frameData, guide)] === 'lay',
  );
  const extra = laid.find((guide) => !guideWorks(frameData.outline, guide));
  return (
    <g>
      {GUIDES.map((guide) => {
        const [a, b] = GUIDE_ENDS[guide].map((p) => at(frame, p));
        const on = laid.includes(guide);
        return (
          <g key={guide}>
            <line
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              stroke={on ? brass : '#a89878'}
              strokeWidth={on ? 3 : 1.2}
              strokeDasharray={on ? '7 5' : '2 4'}
              opacity={on ? 1 : 0.7}
            />
          </g>
        );
      })}
      {tested &&
        laid.map((guide) => {
          const folded = frameData.outline.map((p) => foldPoint(guide, p));
          const bad = guide === extra;
          return (
            <path
              key={`fold-${guide}`}
              d={pathOf(frame, folded)}
              fill={bad ? 'none' : 'rgba(255,255,255,0.35)'}
              stroke={bad ? miss : '#ffffff'}
              strokeWidth={bad ? 2.5 : 2}
              strokeDasharray={bad ? '5 4' : undefined}
            />
          );
        })}
      {tested &&
        extra &&
        (() => {
          const stray = strayCorner(frameData.outline, extra);
          if (!stray) return null;
          const [x, y] = at(frame, foldPoint(extra, stray));
          return <MissMarker x={x} y={y} />;
        })()}
      {solved && (
        <path
          d={pathOf(frame, frameData.outline)}
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          strokeDasharray="3 3"
        />
      )}
    </g>
  );
}

function GuidesScene({
  data,
  props,
  id,
}: {
  data: Extract<KiteData, { mode: 'guides' }>;
  props: SceneProps;
  id: string;
}) {
  const { setup, outcome, onSet, supported } = props;
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const twin = data.frames.length > 1;
  const frames: Frame[] = twin
    ? [
        { x: 64, y: 70, cell: 17 },
        { x: 280, y: 70, cell: 17 },
      ]
    : [{ x: 152, y: 54, cell: 21 }];
  return (
    <g>
      {data.frames.map((frameData, i) => {
        const frame = frames[i];
        return (
          <g key={frameData.name}>
            <Bench
              frame={frame}
              id={id}
              name={twin ? frameData.name : undefined}
            />
            <Shadow dy={3} opacity={0.18}>
              <path d={pathOf(frame, frameData.outline)} />
            </Shadow>
            <path
              d={pathOf(frame, frameData.outline)}
              fill={`url(#${id}-${i === 1 ? 'cloth2' : 'cloth'})`}
              stroke={i === 1 ? '#1f6f66' : '#a33f27'}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {supported &&
              frameData.outline.map((p, k) => {
                const [x, y] = at(frame, p);
                return (
                  <circle
                    key={k}
                    cx={x}
                    cy={y}
                    r="4"
                    fill="#ffffff"
                    stroke={ink}
                    strokeWidth="1.5"
                  />
                );
              })}
            <GuideLines
              frame={frame}
              frameData={frameData}
              setup={setup}
              tested={tested}
              solved={solved}
            />
            {/* Guide chips sit round the frame; tapping one lays or lifts it. */}
            {GUIDES.map((guide) => {
              const key = guideKey(frameData, guide);
              const on = setup[key] === 'lay';
              const size = frame.cell * 8;
              const place: Readonly<
                Record<GuideName, readonly [number, number]>
              > = {
                V: [frame.x + size / 2, frame.y + size + (twin ? 30 : 13)],
                H: [frame.x + size + 18, frame.y + size / 2],
                D: [frame.x + size + 16, frame.y + size + 10],
                U: [frame.x + size + 16, frame.y - 10],
              };
              const [x, y] = place[guide];
              return (
                <g
                  key={key}
                  className={solved ? undefined : 'ls-game-touch'}
                  onClick={
                    solved ? undefined : () => onSet(key, on ? 'lift' : 'lay')
                  }
                >
                  <circle
                    cx={x}
                    cy={y}
                    r="10"
                    fill={on ? brass : '#ffffff'}
                    stroke={brass}
                    strokeWidth="2"
                  />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="800"
                    fill={on ? '#ffffff' : brass}
                  >
                    {guide}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
      {!twin && (
        <g transform="translate(366 92)">
          <rect
            width="100"
            height="92"
            rx="12"
            fill="#ffffff"
            opacity="0.88"
            stroke="#e5dccb"
          />
          <text
            x="50"
            y="20"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill={ink}
          >
            Guide tray
          </text>
          {GUIDES.map((guide, i) => {
            const on = setup[guideKey(data.frames[0], guide)] === 'lay';
            return (
              <g
                key={guide}
                transform={`translate(${12 + (i % 2) * 44} ${32 + Math.floor(i / 2) * 28})`}
              >
                <rect
                  width="34"
                  height="22"
                  rx="7"
                  fill={on ? '#fdf0d5' : '#f2efe8'}
                  stroke={on ? brass : '#d9d2c3'}
                />
                <text
                  x="17"
                  y="15"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill={on ? brass : '#7c8a96'}
                >
                  {guide} {on ? '✓' : '–'}
                </text>
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
}

function SeamScene({
  data,
  props,
  id,
}: {
  data: Extract<KiteData, { mode: 'seam' }>;
  props: SceneProps;
  id: string;
}) {
  const { setup, outcome, onSet, supported } = props;
  const frame: Frame = { x: 152, y: 54, cell: 21 };
  const solved = outcome === 'solved';
  const tested = wasTested(outcome) && !solved;
  const crease = seamCrease(data, setup);
  const moving = seamMoving(setup);
  const vertical = data.orient === 'vertical';
  const problem = seamProblem(data, setup);
  // Turn a seam position into a grid point: corners sit on lines 2, 4 and 6.
  const fixedPoint = (i: number): Point =>
    vertical ? [data.fixed[i], SEAM_LINES[i]] : [SEAM_LINES[i], data.fixed[i]];
  const movingPoint = (i: number): Point =>
    vertical ? [moving[i], SEAM_LINES[i]] : [SEAM_LINES[i], moving[i]];
  const capA: [Point, Point] = vertical
    ? [
        [data.capA[0], 0],
        [data.capA[1], 0],
      ]
    : [
        [0, data.capA[0]],
        [0, data.capA[1]],
      ];
  const capB: [Point, Point] = vertical
    ? [
        [data.capB[0], 8],
        [data.capB[1], 8],
      ]
    : [
        [8, data.capB[0]],
        [8, data.capB[1]],
      ];
  // The fixed side runs from the first end of one cap to the first end of the other.
  const fixedSide: Point[] = [capA[0], ...[0, 1, 2].map(fixedPoint), capB[0]];
  const movingSide: Point[] = [capA[1], ...[0, 1, 2].map(movingPoint), capB[1]];
  const outline: Point[] = [...fixedSide, ...[...movingSide].reverse()];
  const creaseEnds: [Point, Point] = vertical
    ? [
        [crease, 0],
        [crease, 8],
      ]
    : [
        [0, crease],
        [8, crease],
      ];
  const [k1, k2] = creaseEnds.map((p) => at(frame, p));
  const reflect = ([c, r]: Point): Point =>
    vertical ? [2 * crease - c, r] : [c, 2 * crease - r];
  return (
    <g>
      <Bench frame={frame} id={id} />
      {solved && (
        <>
          <Shadow dy={3}>
            <path d={pathOf(frame, outline)} />
          </Shadow>
          <path
            d={pathOf(frame, outline)}
            fill={`url(#${id}-cloth)`}
            stroke="#a33f27"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </>
      )}
      <line
        x1={k1[0]}
        y1={k1[1]}
        x2={k2[0]}
        y2={k2[1]}
        stroke={brass}
        strokeWidth="3"
        strokeDasharray={data.crease === null ? '3 5' : '7 5'}
      />
      <Tab
        x={vertical ? k1[0] : k2[0] + 20}
        y={vertical ? frame.y + frame.cell * 8 + 12 : k2[1]}
        text={data.crease === null ? 'fold?' : 'fold'}
        fill={brass}
        size={9}
        padding={3}
      />
      {supported &&
        (data.crease === null
          ? [capA, capB].map((cap, i) => {
              const [a, b] = cap.map((p) => at(frame, p));
              const mid = at(
                frame,
                vertical
                  ? [capMiddle(i ? data.capB : data.capA), i ? 8 : 0]
                  : [i ? 8 : 0, capMiddle(i ? data.capB : data.capA)],
              );
              return (
                <g key={`cap-ruler-${i}`}>
                  <line
                    x1={a[0]}
                    y1={a[1]}
                    x2={b[0]}
                    y2={b[1]}
                    stroke={saffron}
                    strokeWidth="9"
                    strokeLinecap="round"
                    opacity="0.5"
                  />
                  <path
                    d={
                      vertical
                        ? `M${mid[0]} ${mid[1] - 9}v18`
                        : `M${mid[0] - 9} ${mid[1]}h18`
                    }
                    stroke={ink}
                    strokeWidth="2"
                  />
                </g>
              );
            })
          : [0, 1, 2].map((i) => {
              const from = at(frame, fixedPoint(i));
              const mid = at(
                frame,
                vertical ? [crease, SEAM_LINES[i]] : [SEAM_LINES[i], crease],
              );
              return (
                <line
                  key={`tape-${i}`}
                  x1={from[0]}
                  y1={from[1]}
                  x2={mid[0]}
                  y2={mid[1]}
                  stroke={saffron}
                  strokeWidth="7"
                  strokeLinecap="round"
                  opacity="0.55"
                />
              );
            }))}
      {/* Caps and the fixed side are stitched; the loose side is a free thread. */}
      {[capA, capB].map((cap, i) => (
        <path
          key={`cap-${i}`}
          d={pathOf(frame, cap, false)}
          stroke={indigo}
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
      ))}
      <path
        d={pathOf(frame, fixedSide, false)}
        fill="none"
        stroke={indigo}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d={pathOf(frame, fixedSide, false)}
        fill="none"
        stroke="#ffffff"
        strokeWidth="1"
        strokeDasharray="3 3"
      />
      <path
        d={pathOf(frame, movingSide, false)}
        fill="none"
        stroke={coral}
        strokeWidth="3"
        strokeDasharray={solved ? undefined : '6 4'}
        strokeLinejoin="round"
      />
      {tested && problem !== 'cap' && (
        <path
          d={pathOf(frame, fixedSide.map(reflect), false)}
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.5"
          opacity="0.85"
          strokeDasharray="2 3"
        />
      )}
      {tested &&
        problem !== null &&
        (() => {
          if (problem === 'cap') {
            const [x, y] = at(frame, vertical ? [crease, 0] : [0, crease]);
            return <MissMarker x={x} y={y} />;
          }
          const [x, y] = at(frame, movingPoint(problem));
          return <MissMarker x={x} y={y} />;
        })()}
      {[0, 1, 2].map((i) => {
        const [fx, fy] = at(frame, fixedPoint(i));
        const [mx, my] = at(frame, movingPoint(i));
        return (
          <g key={`corner-${i}`}>
            <rect
              x={fx - 5}
              y={fy - 5}
              width="10"
              height="10"
              rx="2"
              fill={indigo}
              stroke="#fff"
              strokeWidth="1.4"
            />
            <circle
              cx={mx}
              cy={my}
              r="7"
              fill={solved ? coral : '#ffffff'}
              stroke={coral}
              strokeWidth="3"
            />
          </g>
        );
      })}
      {!solved && (
        <Taps
          frame={frame}
          only={([c, r]) =>
            vertical
              ? SEAM_LINES.includes(r as 2 | 4 | 6)
              : SEAM_LINES.includes(c as 2 | 4 | 6)
          }
          onTap={([c, r]) => {
            const line = vertical ? r : c;
            const index = SEAM_LINES.indexOf(line as 2 | 4 | 6);
            if (index >= 0) onSet(SEAM_KEYS[index], vertical ? c : r);
          }}
        />
      )}
      <g transform="translate(358 78)">
        <rect
          width="108"
          height="104"
          rx="12"
          fill="#ffffff"
          opacity="0.88"
          stroke="#e5dccb"
        />
        <text
          x="54"
          y="20"
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill={ink}
        >
          {vertical ? 'Tap rows 2, 4, 6' : 'Tap columns 2, 4, 6'}
        </text>
        <text x="54" y="40" textAnchor="middle" fontSize="10" fill="#4b5d6b">
          {`Fold: ${vertical ? 'column' : 'row'} ${crease}`}
        </text>
        {[0, 1, 2].map((i) => (
          <text
            key={i}
            x="54"
            y={60 + i * 14}
            textAnchor="middle"
            fontSize="10"
            fill="#4b5d6b"
          >
            {vertical
              ? `Row ${SEAM_LINES[i]}: ${data.fixed[i]} | ${moving[i]}`
              : `Col ${SEAM_LINES[i]}: ${data.fixed[i]} | ${moving[i]}`}
          </text>
        ))}
      </g>
    </g>
  );
}

export function Scene(props: SceneProps) {
  const id = useSvgId('kites');
  const data = kiteData(props.level);
  const solved = props.outcome === 'solved';
  return (
    <g>
      <Sky id={id} />
      <Cable count={hung(props.level.id, solved)} />
      {data.mode === 'pins' && <PinsScene data={data} props={props} id={id} />}
      {data.mode === 'guides' && (
        <GuidesScene data={data} props={props} id={id} />
      )}
      {data.mode === 'seam' && <SeamScene data={data} props={props} id={id} />}
    </g>
  );
}

/* ---------- 3D ---------- */

const g3 = ([c, r]: Point): [number, number] => [
  (c - 4) * 0.22,
  (r - 4) * 0.22,
];

function bench3(offsetX = 0): Solid[] {
  const solids: Solid[] = [
    box3([offsetX, -0.07, 0], [2.25, 0.12, 2.25], '#a47148'),
    box3([offsetX, 0.0, 0], [1.98, 0.02, 1.98], linen),
  ];
  for (let i = 0; i <= 8; i += 1) {
    const p = (i - 4) * 0.22;
    solids.push(
      bar([offsetX + p, -0.88], [offsetX + p, 0.88], 0.014, gridLine, {
        width: 0.008,
        height: 0.004,
      }),
    );
    solids.push(
      bar([offsetX - 0.88, p], [offsetX + 0.88, p], 0.014, gridLine, {
        width: 0.008,
        height: 0.004,
      }),
    );
  }
  return solids;
}

function cable3(count: number): Solid[] {
  const solids: Solid[] = [
    box3([-1.75, 0.55, -1.35], [0.06, 1.3, 0.06], '#7a5230'),
    box3([1.75, 0.55, -1.35], [0.06, 1.3, 0.06], '#7a5230'),
    {
      shape: 'cylinder',
      at: [0, 1.18, -1.35],
      size: [0.015, 3.5, 0.015],
      color: '#5b4636',
      turn: [0, 0, 90],
    },
  ];
  for (let i = 0; i < count; i += 1) {
    const x = -1.4 + i * 0.4;
    solids.push(
      box3(
        [x, 0.98, -1.35],
        [0.2, 0.2, 0.012],
        KITE_COLOURS[i % KITE_COLOURS.length],
        { turn: [0, 0, 45] },
      ),
      {
        shape: 'cylinder',
        at: [x, 0.78, -1.35],
        size: [0.008, 0.22, 0.008],
        color: '#ffffff',
      },
    );
  }
  return solids;
}

const outline3 = (
  outline: readonly Point[],
  colour: string,
  offsetX = 0,
  y = 0.035,
) =>
  outline.map((p, i) => {
    const a = g3(p);
    const b = g3(outline[(i + 1) % outline.length]);
    return bar([a[0] + offsetX, a[1]], [b[0] + offsetX, b[1]], y, colour, {
      width: 0.05,
      height: 0.04,
    });
  });

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const data = kiteData(level);
  const solved = outcome === 'solved';
  const solids: Solid[] = [...cable3(hung(level.id, solved))];
  if (data.mode === 'guides') {
    const twin = data.frames.length > 1;
    data.frames.forEach((frameData, i) => {
      const dx = twin ? (i ? 1.25 : -1.25) : 0;
      const scale = twin ? 0.62 : 1;
      const local = (p: Point): [number, number] => {
        const [x, z] = g3(p);
        return [x * scale + dx, z * scale];
      };
      solids.push(
        box3([dx, -0.05, 0], [2.25 * scale, 0.1, 2.25 * scale], '#a47148'),
        box3([dx, 0.005, 0], [1.98 * scale, 0.02, 1.98 * scale], linen),
      );
      frameData.outline.forEach((p, k) => {
        solids.push(
          bar(
            local(p),
            local(frameData.outline[(k + 1) % frameData.outline.length]),
            0.035,
            i ? teal : coral,
            {
              width: 0.05,
              height: 0.05,
            },
          ),
        );
      });
      for (const guide of GUIDES)
        if (setup[guideKey(frameData, guide)] === 'lay') {
          const [a, b] = GUIDE_ENDS[guide];
          solids.push(
            bar(local(a), local(b), 0.03, '#d69e2e', {
              width: 0.025,
              height: 0.02,
              glow: 0.5,
              metal: true,
            }),
          );
        }
    });
    return {
      solids,
      focus: [0, 0.2, -0.2],
      distance: twin ? 4.4 : 3.6,
      sky: '#bfdcef',
    };
  }
  solids.push(...bench3());
  if (data.mode === 'pins') {
    const [a, b] =
      data.axis === 'col'
        ? [g3([data.crease, 0]), g3([data.crease, 8])]
        : [g3([0, data.crease]), g3([8, data.crease])];
    solids.push(
      bar(a, b, 0.025, '#d69e2e', {
        width: 0.03,
        height: 0.015,
        glow: 0.4,
        metal: true,
      }),
    );
    data.pins.forEach((pin) => {
      const [px, pz] = g3(pin.at);
      const ring = g3(ringAt(setup, pin));
      solids.push(
        disc3([px, 0.06, pz], 0.1, 0.1, berry),
        ball3([px, 0.12, pz], 0.07, '#ffffff', { metal: true }),
      );
      solids.push(...ring3(ring, 0.08, 0.04, teal, { glow: solved ? 0.4 : 0 }));
    });
    return { solids, focus: [0, 0.2, -0.2], distance: 3.6, sky: '#bfdcef' };
  }
  const crease = seamCrease(data, setup);
  const moving = seamMoving(setup);
  const vertical = data.orient === 'vertical';
  const pt = (along: number, line: number): Point =>
    vertical ? [along, line] : [line, along];
  const capA: Point[] = vertical
    ? [
        [data.capA[0], 0],
        [data.capA[1], 0],
      ]
    : [
        [0, data.capA[0]],
        [0, data.capA[1]],
      ];
  const capB: Point[] = vertical
    ? [
        [data.capB[0], 8],
        [data.capB[1], 8],
      ]
    : [
        [8, data.capB[0]],
        [8, data.capB[1]],
      ];
  const fixedSide = [
    capA[0],
    ...SEAM_LINES.map((line, i) => pt(data.fixed[i], line)),
    capB[0],
  ];
  const movingSide = [
    capA[1],
    ...SEAM_LINES.map((line, i) => pt(moving[i], line)),
    capB[1],
  ];
  const [k1, k2] = vertical
    ? [g3([crease, 0]), g3([crease, 8])]
    : [g3([0, crease]), g3([8, crease])];
  solids.push(
    bar(k1, k2, 0.025, '#d69e2e', {
      width: 0.03,
      height: 0.015,
      glow: 0.4,
      metal: true,
    }),
  );
  solids.push(
    bar(g3(capA[0]), g3(capA[1]), 0.04, indigo, { width: 0.07, height: 0.05 }),
  );
  solids.push(
    bar(g3(capB[0]), g3(capB[1]), 0.04, indigo, { width: 0.07, height: 0.05 }),
  );
  solids.push(...outline3(fixedSide, indigo).slice(0, -1));
  solids.push(...outline3(movingSide, coral).slice(0, -1));
  movingSide.slice(1, -1).forEach((p) => {
    const [x, z] = g3(p);
    solids.push(disc3([x, 0.06, z], 0.09, 0.06, solved ? coral : '#ffffff'));
  });
  return { solids, focus: [0, 0.2, -0.2], distance: 3.6, sky: '#bfdcef' };
}
