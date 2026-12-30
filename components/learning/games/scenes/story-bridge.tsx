import { useId } from 'react';
import type { Model3D, Solid } from '@/lib/three-d/model';
import {
  plankControls,
  plankIndex,
  plankLabel,
} from '@/lib/games/story-bridge';
import {
  Label,
  Lines,
  ink,
  list,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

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
  deckY,
}: SceneProps & { deckY: number }) {
  const controls = plankControls(level);
  return (
    <>
      {[70, 190, 310, 400].map((x) => (
        <rect
          key={x}
          x={x}
          y={deckY + 18}
          width="12"
          height="58"
          fill="#7b5233"
          stroke={ink}
          strokeWidth="1.6"
        />
      ))}
      {controls.map((control, index) => {
        const x = PLANK_X[index] ?? 82 + index * 120;
        const colour =
          PLANK_COLOURS[
            plankIndex(level, control.key, setup[control.key]) %
              PLANK_COLOURS.length
          ];
        return (
          <g key={control.key}>
            <rect
              x={x - 58}
              y={deckY}
              width="116"
              height="34"
              rx="5"
              fill={colour}
              stroke={ink}
              strokeWidth="2.5"
            />
            <path
              d={`M${x - 50} ${deckY + 11}h100M${x - 50} ${deckY + 23}h100`}
              stroke={ink}
              strokeWidth="1.2"
              opacity="0.35"
            />
            <Label x={x} y={deckY + 22} size={14} fill="#ffffff">
              {control.short}
            </Label>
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
      <path
        d={`M24 ${deckY - 16}h432`}
        stroke="#7b5233"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {[40, 150, 262, 374, 442].map((x) => (
        <line
          key={x}
          x1={x}
          y1={deckY - 16}
          x2={x}
          y2={deckY}
          stroke="#7b5233"
          strokeWidth="5"
        />
      ))}
    </>
  );
}

export function Scene(props: SceneProps) {
  const { level, setup } = props;
  const id = useId();
  const controls = plankControls(level);
  return (
    <>
      <Riverbank id={id} height={260} />
      <BridgeDeck {...props} deckY={104} />
      {controls.map((control, index) => {
        const x = PLANK_X[index] ?? 82 + index * 120;
        return (
          <g key={control.key}>
            <rect
              x={x - 56}
              y="152"
              width="112"
              height="92"
              rx="8"
              fill="#fff8ec"
              stroke="#7b5233"
              strokeWidth="2"
            />
            <Lines
              x={x}
              y={170}
              text={plankLabel(level, control.key, setup[control.key])}
              size={12.5}
              width={17}
            />
          </g>
        );
      })}
      <Bram x={438} y={66} scale={0.82} />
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
