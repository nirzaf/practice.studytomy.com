import { useId } from 'react';
import type { Model3D, Solid } from '@/lib/three-d/model';
import {
  plankControls,
  plankIndex,
  plankLabel,
} from '@/lib/games/story-bridge';
import {
  Label,
  ink,
  list,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { Outdoor } from './backdrops';

const PLANK_COLOURS = ['#c96f2e', '#2e7d6b', '#5b7fb8', '#9b5ea7'];
const PLANK_X = [82, 202, 322];

/** Bram the beaver, with tool belt, big teeth and a flat tail. */
function Bram({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M14 34q30 4 34 22q-22 10 -40 -2z"
        fill="#6b4a2f"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M22 40l18 12M34 38l8 16"
        stroke={ink}
        strokeWidth="1.4"
        opacity="0.5"
      />
      <ellipse
        cx="0"
        cy="26"
        rx="21"
        ry="27"
        fill="#8a5a33"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="34" rx="12" ry="18" fill="#d9b98a" />
      <rect
        x="-20"
        y="18"
        width="40"
        height="9"
        fill="#5d3d24"
        stroke={ink}
        strokeWidth="1.5"
      />
      <rect
        x="-6"
        y="19"
        width="12"
        height="7"
        fill="#f2b01e"
        stroke={ink}
        strokeWidth="1.2"
      />
      <circle
        cx="-15"
        cy="-20"
        r="7"
        fill="#8a5a33"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="15"
        cy="-20"
        r="7"
        fill="#8a5a33"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="0"
        cy="-4"
        r="19"
        fill="#a06a3c"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="7" rx="11" ry="9" fill="#e8cf9f" />
      <circle cx="-7" cy="-8" r="2.4" fill={ink} />
      <circle cx="7" cy="-8" r="2.4" fill={ink} />
      <ellipse cx="0" cy="2" rx="5" ry="3.6" fill={ink} />
      <rect
        x="-6"
        y="10"
        width="12"
        height="10"
        rx="2"
        fill="#ffffff"
        stroke={ink}
        strokeWidth="1.6"
      />
      <line x1="0" y1="10" x2="0" y2="20" stroke={ink} strokeWidth="1.4" />
      <Label x={0} y={70} size={14}>
        Bram
      </Label>
    </g>
  );
}

function Riverbank({ id, height }: { id: string; height: number }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#bfe3f2" />
          <stop offset="1" stopColor="#eaf6ec" />
        </linearGradient>
        <linearGradient id={`${id}river`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#4aa3c7" />
          <stop offset="1" stopColor="#2e7da8" />
        </linearGradient>
      </defs>
      <rect width="480" height={height} fill={`url(#${id})`} />
      <circle
        cx="42"
        cy="34"
        r="20"
        fill="#f7c948"
        stroke="#e0a81e"
        strokeWidth="2"
      />
      {list(4).map((i) => (
        <g
          key={i}
          transform={`translate(${70 + i * 118} ${30 + (i % 2) * 14})`}
        >
          <ellipse rx="26" ry="11" fill="#ffffff" opacity="0.9" />
          <ellipse cx="16" cy="4" rx="18" ry="9" fill="#ffffff" opacity="0.9" />
        </g>
      ))}
      <rect y={height - 74} width="480" height="74" fill={`url(#${id}river)`} />
      {list(9).map((i) => (
        <path
          key={i}
          d={`M${18 + i * 54} ${height - 52 + (i % 3) * 14}q14 -7 28 0`}
          stroke="#dff3fb"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          opacity="0.75"
        />
      ))}
      <path d={`M0 ${height - 74}h86l-14 74H0z`} fill="#7fae5a" />
      <path d={`M480 ${height - 74}h-86l14 74h72z`} fill="#7fae5a" />
    </>
  );
}

function BridgeDeck({
  level,
  setup,
  onSet,
  readOnly,
  outcome,
  deckY,
}: SceneProps & { deckY: number }) {
  const controls = plankControls(level);
  const solved = outcome === 'solved';
  return (
    <>
      {/* The finished ends of the bridge, on each bank */}
      {[
        [-4, 26],
        [384, 100],
      ].map(([x, width]) => (
        <rect
          key={x}
          x={x}
          y={deckY + 4}
          width={width}
          height="26"
          fill="#9a6b42"
          stroke={ink}
          strokeWidth="2"
        />
      ))}
      <path
        d={`M18 ${deckY - 44}q184 74 368 0`}
        stroke="#7b5233"
        strokeWidth="5"
        fill="none"
      />
      {PLANK_X.flatMap((x) => [x - 40, x + 40]).map((x) => {
        const t = (x - 18) / 368;
        return (
          <path
            key={x}
            d={`M${x} ${deckY - 44 + 148 * t * (1 - t)}V${deckY + 4}`}
            stroke="#a87b50"
            strokeWidth="3"
          />
        );
      })}
      {[18, 386].map((x) => (
        <g key={x}>
          <rect
            x={x - 7}
            y={deckY - 52}
            width="14"
            height="92"
            rx="3"
            fill="#7b5233"
            stroke={ink}
            strokeWidth="1.6"
          />
          <circle cx={x} cy={deckY - 55} r="7" fill="#f2b01e" />
        </g>
      ))}
      {controls.map((control, index) => {
        const x = PLANK_X[index] ?? 82 + index * 120;
        const tilt = solved ? 0 : [-2.4, 1.8, -1.6][index % 3];
        return (
          <g key={control.key}>
            <g transform={`rotate(${tilt} ${x} ${deckY + 17})`}>
              <rect
                x={x - 58}
                y={deckY}
                width="116"
                height="34"
                rx="5"
                fill={PLANK_COLOURS[index % PLANK_COLOURS.length]}
                stroke={ink}
                strokeWidth="2.5"
              />
              <path
                d={`M${x - 50} ${deckY + 7}h72M${x - 34} ${deckY + 28}h84`}
                stroke="#fff"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity=".35"
              />
              {[-49, 49].map((dx) => (
                <circle
                  key={dx}
                  cx={x + dx}
                  cy={deckY + 17}
                  r="2.6"
                  fill="#fff3d6"
                  stroke={ink}
                />
              ))}
              <Label x={x} y={deckY + 22} size={14} fill="#ffffff">
                {control.short}
              </Label>
            </g>
            {!readOnly && onSet && (
              <rect
                className="ls-game-touch"
                x={x - 58}
                y={deckY - 8}
                width="116"
                height="50"
                fill="transparent"
                onClick={() => {
                  const current = plankIndex(
                    level,
                    control.key,
                    setup[control.key],
                  );
                  const next =
                    control.options[(current + 1) % control.options.length];
                  if (next) onSet(control.key, next.value);
                }}
              />
            )}
          </g>
        );
      })}
    </>
  );
}

/** The river and its banks below the bridge. */
function River() {
  const id = useId();
  return (
    <Outdoor look="river" horizon={178} sun={[428, 30]}>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#7cc6df" />
          <stop offset="1" stopColor="#3487b0" />
        </linearGradient>
      </defs>
      <path d="M36 178H372q14 40 44 82H-8q34-42 44-82z" fill={`url(#${id})`} />
      <path
        d="M30 200q12-6 24 0t24 0M150 250q12-6 24 0t24 0M352 226q12-6 24 0t24 0M262 190q12-6 24 0t24 0"
        stroke="#e3f6fc"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        opacity=".8"
      />
    </Outdoor>
  );
}

function wrap(text: string, max: number): string[] {
  const lines: string[] = [''];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > max) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

export function Scene(props: SceneProps) {
  const { level, setup } = props;
  const controls = plankControls(level);
  return (
    <>
      <River />
      <BridgeDeck {...props} deckY={88} />
      {controls.map((control, index) => {
        const x = PLANK_X[index] ?? 82 + index * 120;
        const lines = wrap(
          plankLabel(level, control.key, setup[control.key]),
          16,
        );
        return (
          <g key={control.key}>
            <path
              d={`M${x - 36} 122v16M${x + 36} 122v16`}
              stroke="#a87b50"
              strokeWidth="3"
            />
            <rect
              x={x - 58}
              y="136"
              width="116"
              height="112"
              rx="9"
              fill="#fff8ec"
              stroke="#7b5233"
              strokeWidth="2"
            />
            <text
              x={x}
              textAnchor="middle"
              fontSize="12.5"
              fontWeight="700"
              fill={ink}
            >
              {lines.map((line, row) => (
                <tspan
                  key={row}
                  x={x}
                  y={196 + (row - (lines.length - 1) / 2) * 15.5}
                >
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
      <Bram x={432} y={54} scale={0.86} />
    </>
  );
}

export function Tools({ level, setup, readOnly }: SceneProps) {
  const controls = plankControls(level);
  return (
    <>
      <p>
        <strong>Your story bridge so far:</strong>{' '}
        {controls
          .map(
            (control) =>
              `${control.short.toLowerCase()} — ${plankLabel(level, control.key, setup[control.key])}`,
          )
          .join('; ')}
        .
      </p>
      {!readOnly && (
        <p>
          Change any plank below, or tap a plank in the picture to try its next
          idea.
        </p>
      )}
    </>
  );
}

export function Opening() {
  const id = useId();
  const labels: [string, string][] = [
    ['Opening', PLANK_COLOURS[0]],
    ['Problem', PLANK_COLOURS[1]],
    ['Ending', PLANK_COLOURS[2]],
  ];
  return (
    <>
      <style>{`@media (prefers-reduced-motion: no-preference) {
        @keyframes river-drift {0% {transform:translateX(0)} 100% {transform:translateX(18px)}}
        .river-drift {animation:river-drift 2.6s ease-in-out infinite alternate}
      }`}</style>
      <Riverbank id={id} height={180} />
      <g className="river-drift">
        {list(6).map((i) => (
          <path
            key={i}
            d={`M${30 + i * 76} ${146 + (i % 2) * 16}q14 -7 28 0`}
            stroke="#ffffff"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            opacity="0.8"
          />
        ))}
      </g>
      {[70, 190, 310, 400].map((x) => (
        <rect
          key={x}
          x={x}
          y="104"
          width="12"
          height="44"
          fill="#7b5233"
          stroke={ink}
          strokeWidth="1.6"
        />
      ))}
      {labels.map(([label, colour], index) => {
        const x = PLANK_X[index];
        return (
          <g key={label}>
            <rect
              x={x - 58}
              y="72"
              width="116"
              height="34"
              rx="5"
              fill={colour}
              stroke={ink}
              strokeWidth="2.5"
            />
            <Label x={x} y={94} size={14} fill="#ffffff">
              {label}
            </Label>
          </g>
        );
      })}
      <path
        d="M24 56h432"
        stroke="#7b5233"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <Bram x={438} y={34} scale={0.72} />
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
    turn?: Solid['turn'],
  ) =>
    solids.push({ shape: 'box', at: [x, y, z], size: [w, h, d], color, turn });

  // River and banks.
  box(0, -0.16, 0, 6.4, 0.24, 3.8, '#2e7da8');
  box(-2.75, 0.02, 0, 1.3, 0.42, 3.8, '#7fae5a');
  box(2.75, 0.02, 0, 1.3, 0.42, 3.8, '#7fae5a');
  for (let i = 0; i < 8; i++)
    box(
      -1.9 + (i % 4) * 1.25,
      -0.02,
      -1.1 + Math.floor(i / 4) * 2.1,
      0.7,
      0.05,
      0.16,
      '#dff3fb',
    );

  // Bridge posts and rails.
  for (const x of [-2.05, -0.7, 0.7, 2.05])
    for (const z of [-0.62, 0.62])
      solids.push({
        shape: 'cylinder',
        at: [x, 0.45, z],
        size: [0.17, 1.15, 0.17],
        color: '#7b5233',
      });
  for (const z of [-0.62, 0.62]) {
    box(0, 1.32, z, 5.2, 0.11, 0.11, '#7b5233');
    for (const x of [-2.4, -1.2, 0, 1.2, 2.4])
      box(x, 1.14, z, 0.09, 0.42, 0.09, '#8a5a33');
  }

  // The three story planks, coloured by the current choices.
  const controls = plankControls(level);
  controls.forEach((control, index) => {
    const x = -1.55 + index * 1.55;
    const colour =
      PLANK_COLOURS[
        plankIndex(level, control.key, setup[control.key]) %
          PLANK_COLOURS.length
      ];
    box(x, 0.96, 0, 1.48, 0.16, 1.45, colour);
    box(x, 1.06, 0, 1.1, 0.05, 0.5, '#fff8ec');
    // Signpost card in front of each plank.
    box(x, 0.38, 1.05, 1.05, 0.66, 0.07, '#fff8ec', [0, -6, 0]);
    box(x, 0.48, 1.1, 0.8, 0.09, 0.03, colour);
    box(x, 0.3, 1.1, 0.62, 0.07, 0.03, '#8a97a5');
  });

  // Bram on the far bank, with a log pile and trees.
  solids.push({
    shape: 'capsule',
    at: [2.72, 0.72, 0.85],
    size: [0.52, 1.05, 0.52],
    color: '#8a5a33',
  });
  solids.push({
    shape: 'sphere',
    at: [2.72, 1.42, 0.85],
    size: [0.55, 0.55, 0.55],
    color: '#a06a3c',
  });
  box(2.72, 1.24, 0.56, 0.26, 0.22, 0.1, '#ffffff');
  box(3.05, 0.28, 1.05, 0.62, 0.14, 0.42, '#6b4a2f', [0, 18, 0]);
  for (let i = 0; i < 3; i++)
    solids.push({
      shape: 'cylinder',
      at: [-2.72, 0.34 + i * 0.24, 1.05],
      size: [0.24, 0.95, 0.24],
      color: i % 2 ? '#8a5a33' : '#a06a3c',
      turn: [0, 0, 90],
    });
  for (const [x, z, h] of [
    [-2.9, -1.3, 1.6],
    [2.95, -1.35, 1.35],
    [-2.35, -1.45, 1.05],
  ] as const)
    solids.push({
      shape: 'cone',
      at: [x, 0.25 + h / 2, z],
      size: [0.85, h, 0.85],
      color: '#2e7d4f',
    });

  return {
    solids: solids.slice(0, 220),
    focus: [0, 0.8, 0],
    distance: 7.8,
    sky: '#bfe3f2',
    horizon: '#eaf6ec',
    lighting: 'day',
  };
}
