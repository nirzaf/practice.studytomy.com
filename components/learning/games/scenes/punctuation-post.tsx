import { useId } from 'react';
import type { Model3D, Solid } from '@/lib/three-d/model';
import {
  postMarks,
  punctuationPost,
  renderPostText,
} from '@/lib/games/punctuation-post';
import { Label, ink, type ModelProps, type SceneProps } from '../scene-kit';
import { Room } from './backdrops';

const STAMP_COLOURS = ['#c0392b', '#2e7d6b', '#7b5ea7', '#d98a1f'];

/** Wrap text to a character width, keeping explicit line breaks. */
function wrap(text: string, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(' ')) {
      if (line && line.length + word.length + 1 > width) {
        lines.push(line);
        line = word;
      } else line = line ? `${line} ${word}` : word;
    }
    if (line) lines.push(line);
  }
  return lines.slice(0, 6);
}

/** Pippa the pigeon postmaster, with cap, satchel and a letter. */
function Pippa({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse
        cx="0"
        cy="34"
        rx="21"
        ry="27"
        fill="#8d99ae"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="42" rx="12" ry="18" fill="#dfe6ef" />
      <path
        d="M-20 22q-14 16 -6 34q10 -4 12 -22z"
        fill="#6c7a90"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M20 22q14 16 6 34q-10 -4 -12 -22z"
        fill="#6c7a90"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="0"
        cy="2"
        r="19"
        fill="#aeb9c9"
        stroke={ink}
        strokeWidth="2"
      />
      <path d="M-15 12q15 12 30 0l-4 12q-11 7 -22 0z" fill="#2e7d6b" />
      <path
        d="M-19 -8q19 -16 38 0l-3 6q-16 -9 -32 0z"
        fill="#c0392b"
        stroke={ink}
        strokeWidth="2"
      />
      <rect
        x="-8"
        y="-24"
        width="16"
        height="10"
        rx="3"
        fill="#c0392b"
        stroke={ink}
        strokeWidth="2"
      />
      <circle cx="-7" cy="0" r="2.6" fill={ink} />
      <circle cx="7" cy="0" r="2.6" fill={ink} />
      <path
        d="M-6 7h12l-6 9z"
        fill="#f2b01e"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M-16 30l32 22" stroke="#7b5233" strokeWidth="5" />
      <rect
        x="8"
        y="44"
        width="24"
        height="18"
        rx="3"
        fill="#a67c44"
        stroke={ink}
        strokeWidth="2"
      />
      <rect
        x="12"
        y="40"
        width="16"
        height="10"
        fill="#fff8ec"
        stroke={ink}
        strokeWidth="1.5"
      />
    </g>
  );
}

function Postbox({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x="-20"
        y="-34"
        width="40"
        height="68"
        rx="8"
        fill="#c0392b"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-20 -26q20 -18 40 0z"
        fill="#96281b"
        stroke={ink}
        strokeWidth="2"
      />
      <rect x="-13" y="-20" width="26" height="6" rx="3" fill={ink} />
      <rect
        x="-13"
        y="-6"
        width="26"
        height="18"
        fill="#fff8ec"
        stroke={ink}
        strokeWidth="1.5"
      />
      <Label x={0} y={7} size={11}>
        POST
      </Label>
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const lines = wrap(renderPostText(level, setup), 31);
  // The meaning choice is written on the letter, so only gaps get a stamp.
  const gaps = level.mode === 'finale-owners' ? 3 : undefined;
  const marks = postMarks(level, setup).slice(0, gaps);
  const solved = outcome === 'solved';
  return (
    <>
      <Room look="post" floor={222} />
      {/* Parcels on a shelf */}
      <g stroke={ink} strokeWidth="1.5">
        <rect x="16" y="34" width="30" height="26" rx="2" fill="#dcb583" />
        <rect x="50" y="42" width="30" height="18" rx="2" fill="#c9a06b" />
        <rect x="22" y="18" width="20" height="16" rx="2" fill="#e8c99a" />
      </g>
      <path
        d="M31 34v26M16 46h30M65 42v18M32 18v16"
        stroke="#a33d05"
        strokeWidth="2"
      />
      <rect x="10" y="60" width="78" height="7" rx="2" fill="#7b5233" />
      <path d="M20 67v9l9-9M78 67v9l-9-9" fill="#5d3d24" />
      {/* The letter on the counter */}
      <rect
        x="102"
        y="24"
        width="272"
        height="142"
        rx="8"
        fill="#5d3d24"
        opacity=".16"
      />
      <rect
        x="96"
        y="18"
        width="272"
        height="142"
        rx="8"
        fill="#fffdf6"
        stroke="#7b5233"
        strokeWidth="2.5"
      />
      <path d="M97 26q0-7 8-7h254q8 0 8 7v22H97z" fill="#f3e2c2" />
      <Label x={226} y={39} size={16}>
        {solved ? 'Ready to post!' : 'Stamp the gaps'}
      </Label>
      <g fill="#c0392b" transform="translate(344 34)" aria-hidden="true">
        <path d="M-11-10h22v20h-22z" />
        <path d="M-8-7h16v14h-16z" fill="#fff8ec" />
        <path d="M0-5l1.6 3.4 3.7.4-2.8 2.5.8 3.7L0 3.1-3.3 5l.8-3.7-2.8-2.5 3.7-.4z" />
      </g>
      {[0, 1, 2, 3, 4].map((row) => (
        <path
          key={row}
          d={`M112 ${82 + row * 19}h240`}
          stroke="#8fb3cc"
          strokeWidth="1"
          opacity=".35"
        />
      ))}
      {lines.map((line, index) => (
        <Label key={`${index}-${line}`} x={232} y={76 + index * 19} size={16}>
          {line}
        </Label>
      ))}
      {/* Stamp tray: one stamp per gap, changing with the setup */}
      <rect
        x="92"
        y="212"
        width={marks.length * 70 + 12}
        height="14"
        rx="5"
        fill="#5d3d24"
      />
      {marks.map((mark, index) => (
        <g key={index} transform={`translate(${132 + index * 70} 200)`}>
          <circle
            cy="-24"
            r="8"
            fill="#a86f3d"
            stroke={ink}
            strokeWidth="1.5"
          />
          <path
            d="M-6-19h12l3 6h-18z"
            fill="#8a5a33"
            stroke={ink}
            strokeWidth="1.5"
          />
          <rect
            x="-30"
            y="-14"
            width="60"
            height="32"
            rx="6"
            fill={STAMP_COLOURS[index % STAMP_COLOURS.length]}
            stroke={ink}
            strokeWidth="2"
          />
          <Label x={0} y={7} size={mark.length > 3 ? 13 : 19} fill="#ffffff">
            {mark}
          </Label>
        </g>
      ))}
      <Pippa x={420} y={108} />
      <Label x={420} y={200} size={15}>
        Pippa
      </Label>
      <Postbox x={46} y={194} />
    </>
  );
}

export function Tools({ level, setup, readOnly }: SceneProps) {
  const text = renderPostText(level, setup);
  if (readOnly)
    return (
      <p style={{ whiteSpace: 'pre-line', margin: 0 }}>
        {`Your letter: ${text}`}
      </p>
    );
  return (
    <div className="grid gap-2">
      <p
        style={{
          borderInlineStart: '3px solid #c0392b',
          paddingInlineStart: 10,
          margin: 0,
          whiteSpace: 'pre-line',
          fontWeight: 600,
        }}
      >
        {`Your letter:\n${text}`}
      </p>
      <p style={{ margin: 0 }}>
        Read it aloud. Does each stamp match the sentence: telling, asking,
        feeling, listing or speaking?
      </p>
    </div>
  );
}

export function Opening() {
  const rawId = useId();
  const id = `post-open-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#f7ead2" />
          <stop offset="1" stopColor="#e8cf9f" />
        </linearGradient>
      </defs>
      <rect width="480" height="180" fill={`url(#${id})`} />
      <rect y="152" width="480" height="28" fill="#a67c44" />
      <rect
        x="120"
        y="34"
        width="240"
        height="104"
        rx="10"
        fill="#fffdf6"
        stroke="#7b5233"
        strokeWidth="3"
      />
      <Label x={240} y={66} size={21}>
        The Punctuation Post
      </Label>
      <Label x={240} y={96} size={17}>
        Stamp . ? ! , and “ ”
      </Label>
      <Label x={240} y={122} size={15}>
        Letters that make sense can fly
      </Label>
      <Postbox x={62} y={112} />
      <Pippa x={420} y={74} scale={0.92} />
      <Label x={420} y={162} size={15}>
        Pippa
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
    turn?: Solid['turn'],
  ) =>
    solids.push({ shape: 'box', at: [x, y, z], size: [w, h, d], color, turn });

  box(0, -0.12, 0, 5.8, 0.24, 3.4, '#a67c44');
  // Counter and the big letter board behind it.
  box(-0.3, 0.34, 0.95, 3.2, 0.16, 0.9, '#7b5233');
  box(-1.7, 0.15, 0.95, 0.16, 0.32, 0.8, '#5d3d24');
  box(1.1, 0.15, 0.95, 0.16, 0.32, 0.8, '#5d3d24');
  box(-0.3, 1.35, -0.75, 3.1, 1.9, 0.14, '#fffdf6', [0, -4, 0]);
  box(-0.3, 2.18, -0.66, 3.1, 0.28, 0.1, '#f3e2c2', [0, -4, 0]);
  for (let row = 0; row < 4; row++)
    box(
      -0.55,
      1.78 - row * 0.34,
      -0.64,
      2.1 - row * 0.25,
      0.09,
      0.06,
      '#8d99ae',
    );

  // One stamp block per gap: colour and height follow the chosen option.
  const controls = punctuationPost.controls(level, setup);
  controls.forEach((control, index) => {
    const optionIndex =
      control.kind === 'choice'
        ? Math.max(
            0,
            control.options.findIndex(
              (option) => option.value === setup[control.key],
            ),
          )
        : 0;
    const height = 0.3 + optionIndex * 0.22;
    box(
      -1.55 + index * 0.82,
      0.42 + height / 2,
      0.95,
      0.58,
      height,
      0.58,
      STAMP_COLOURS[index % STAMP_COLOURS.length],
    );
    box(-1.55 + index * 0.82, 0.5 + height, 0.95, 0.3, 0.14, 0.3, '#5d3d24');
  });

  // Red postbox on the left.
  box(-2.35, 0.62, 0.55, 0.62, 1.24, 0.62, '#c0392b');
  solids.push({
    shape: 'cylinder',
    at: [-2.35, 1.3, 0.55],
    size: [0.64, 0.18, 0.64],
    color: '#96281b',
  });
  box(-2.35, 1.02, 0.88, 0.4, 0.09, 0.05, '#172b3a');
  box(-2.35, 0.68, 0.88, 0.36, 0.3, 0.05, '#fff8ec');

  // Pippa the pigeon on the right.
  solids.push({
    shape: 'capsule',
    at: [2.05, 0.72, 0.55],
    size: [0.58, 1.15, 0.58],
    color: '#8d99ae',
  });
  solids.push({
    shape: 'sphere',
    at: [2.05, 1.52, 0.55],
    size: [0.58, 0.58, 0.58],
    color: '#aeb9c9',
  });
  solids.push({
    shape: 'cone',
    at: [2.05, 1.44, 0.95],
    size: [0.2, 0.34, 0.2],
    color: '#f2b01e',
    turn: [0, 90, 0],
  });
  box(2.05, 1.84, 0.55, 0.52, 0.14, 0.52, '#c0392b');
  box(2.05, 1.18, 0.82, 0.4, 0.22, 0.1, '#2e7d6b');
  box(2.42, 0.55, 0.85, 0.42, 0.34, 0.14, '#a67c44', [18, 0, 0]);

  // Parcels on a shelf behind.
  box(1.95, 2.05, -0.95, 1.3, 0.1, 0.45, '#7b5233');
  box(1.65, 2.32, -0.95, 0.5, 0.44, 0.42, '#d9b380', [8, 0, 0]);
  box(2.25, 2.3, -0.95, 0.56, 0.4, 0.42, '#c9a06b', [-6, 0, 0]);

  return {
    solids: solids.slice(0, 200),
    focus: [0, 0.95, 0],
    distance: 7.6,
    sky: '#f7ead2',
    horizon: '#e8cf9f',
    lighting: 'studio',
    lamps: [{ at: [-1.6, 2.6, 1.8], color: '#ffd9a0', power: 1.2, reach: 7 }],
  };
}
