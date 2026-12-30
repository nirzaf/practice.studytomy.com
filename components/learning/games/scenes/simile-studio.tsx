import { useId } from 'react';
import type { Model3D, Solid } from '@/lib/three-d/model';
import { paintingText } from '@/lib/games/simile-studio';
import {
  Label,
  ink,
  list,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

const PALETTES: Readonly<Record<string, [string, string, string]>> = {
  sunny: ['#bfe8f5', '#7ec850', '#f2b01e'],
  night: ['#2b3a67', '#49648f', '#f7e8a0'],
  meadow: ['#cdeffd', '#8fd45e', '#e67e22'],
  cave: ['#4a4258', '#6b5f7d', '#f2b01e'],
  forest: ['#33473a', '#4f7257', '#c9d66b'],
  sea: ['#a8dcf0', '#2e8fb8', '#ffffff'],
  snow: ['#dceefb', '#ffffff', '#7fb3d9'],
  sunset: ['#f7c59f', '#e07a5f', '#f2b01e'],
  festival: ['#5b4a8a', '#8a6fc9', '#f7b731'],
};

const paletteFor = (level: SceneProps['level']): [string, string, string] =>
  PALETTES[String(level.goal.palette)] ?? PALETTES.sunny;

/** Wrap the painted sentence into short lines for the canvas. */
function wrap(text: string, width = 30): string[] {
  const lines: string[] = [''];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > width) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines.slice(0, 6);
}

/** Cleo the chameleon artist, paintbrush in hand and tail curled. */
function Cleo({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M14 44q34 6 30 -18q-3 -18 -18 -13q-12 4 -6 15"
        fill="none"
        stroke="#2e9e5b"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <ellipse
        cx="0"
        cy="34"
        rx="21"
        ry="27"
        fill="#3cb371"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-15 20h30l-4 34h-22z"
        fill="#f7f0dc"
        stroke={ink}
        strokeWidth="1.5"
      />
      <circle cx="-6" cy="34" r="4" fill="#e74c3c" />
      <circle cx="7" cy="44" r="4" fill="#2e8fb8" />
      <circle cx="2" cy="27" r="3" fill="#f2b01e" />
      <path
        d="M-19 -6q4 -20 19 -20t19 20q-19 -8 -38 0z"
        fill="#2e9e5b"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse
        cx="0"
        cy="2"
        rx="20"
        ry="17"
        fill="#57c785"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="-10"
        cy="-4"
        r="7"
        fill="#3cb371"
        stroke={ink}
        strokeWidth="1.5"
      />
      <circle
        cx="10"
        cy="-4"
        r="7"
        fill="#3cb371"
        stroke={ink}
        strokeWidth="1.5"
      />
      <circle cx="-10" cy="-4" r="2.6" fill={ink} />
      <circle cx="10" cy="-4" r="2.6" fill={ink} />
      <path
        d="M-9 9q9 7 18 0"
        fill="none"
        stroke={ink}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="-15" cy="7" r="3.5" fill="#f2a0b5" />
      <circle cx="15" cy="7" r="3.5" fill="#f2a0b5" />
      <g transform="translate(24 30) rotate(24)">
        <rect x="-2" y="-26" width="5" height="30" rx="2" fill="#a67c44" />
        <path
          d="M-3 4h7l-3.5 12z"
          fill="#e74c3c"
          stroke={ink}
          strokeWidth="1"
        />
      </g>
      <Label x={0} y={76} size={15}>
        Cleo
      </Label>
    </g>
  );
}

function Motif({ motif, colour }: { motif: string; colour: string }) {
  if (motif === 'moon')
    return (
      <path
        d="M52 34a22 22 0 1 0 14 38a17 17 0 1 1 -14 -38z"
        fill={colour}
        stroke={ink}
        strokeWidth="2"
      />
    );
  if (motif === 'wave')
    return (
      <g fill="none" stroke={colour} strokeWidth="5" strokeLinecap="round">
        <path d="M24 52q14 -14 28 0t28 0" />
        <path d="M24 70q14 -14 28 0t28 0" />
      </g>
    );
  if (motif === 'tree')
    return (
      <g>
        <rect x="48" y="52" width="8" height="26" fill="#7b5233" />
        <circle
          cx="52"
          cy="38"
          r="22"
          fill={colour}
          stroke={ink}
          strokeWidth="2"
        />
      </g>
    );
  if (motif === 'heart')
    return (
      <path
        d="M52 74C30 56 26 42 36 33c7 -6 14 -2 16 4 2 -6 9 -10 16 -4 10 9 6 23 -16 41z"
        fill="#e74c3c"
        stroke={ink}
        strokeWidth="2"
      />
    );
  if (motif === 'star')
    return (
      <path
        d="M52 24l7 17 18 2 -13 12 4 18 -16 -9 -16 9 4 -18 -13 -12 18 -2z"
        fill={colour}
        stroke={ink}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    );
  return (
    <g>
      <circle
        cx="52"
        cy="50"
        r="19"
        fill={colour}
        stroke={ink}
        strokeWidth="2"
      />
      {list(8).map((i) => {
        const angle = (i * Math.PI) / 4;
        return (
          <line
            key={i}
            x1={52 + Math.cos(angle) * 24}
            y1={50 + Math.sin(angle) * 24}
            x2={52 + Math.cos(angle) * 31}
            y2={50 + Math.sin(angle) * 31}
            stroke={colour}
            strokeWidth="4"
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

export function Scene({ level, setup }: SceneProps) {
  const id = useId();
  const [sky, ground, accent] = paletteFor(level);
  const lines = wrap(paintingText(level, setup));
  const dark = ['night', 'cave', 'forest', 'festival'].includes(
    String(level.goal.palette),
  );
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset="1" stopColor={ground} />
        </linearGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id})`} />
      <path
        d="M0 214q90 -34 190 -12t290 -6v64H0z"
        fill={ground}
        opacity="0.85"
      />
      <Motif motif={String(level.goal.motif ?? 'sun')} colour={accent} />
      {/* Easel and canvas */}
      <path
        d="M120 238l52 -196 52 196M104 196h136"
        fill="none"
        stroke="#7b5233"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <rect
        x="104"
        y="34"
        width="252"
        height="168"
        rx="8"
        fill="#fff8ec"
        stroke="#7b5233"
        strokeWidth="4"
      />
      <Label x={230} y={60} size={16}>
        {String(level.goal.sceneLabel ?? 'A painting in words')}
      </Label>
      {lines.map((line, i) => (
        <Label key={i} x={230} y={92 + i * 21} size={15}>
          {line}
        </Label>
      ))}
      {/* Palette of word paints */}
      <g transform="translate(386 208)">
        <ellipse
          cx="0"
          cy="0"
          rx="46"
          ry="30"
          fill="#d9a05b"
          stroke={ink}
          strokeWidth="2"
        />
        {['#e74c3c', '#f2b01e', '#3cb371', '#2e8fb8', '#8a6fc9'].map(
          (colour, i) => (
            <circle
              key={colour}
              cx={-30 + i * 15}
              cy={i % 2 ? 8 : -8}
              r="7"
              fill={colour}
              stroke={ink}
              strokeWidth="1"
            />
          ),
        )}
      </g>
      <Cleo x={428} y={104} />
      <Label x={180} y={248} size={15} fill={dark ? '#ffffff' : ink}>
        {level.mode === 'finale-painting'
          ? `Mood: ${String(setup.mood)}`
          : level.mode === 'design-painting'
            ? 'Your own place, painted in words'
            : 'Paint the description with words'}
      </Label>
    </>
  );
}

export function Tools({ level, setup, readOnly, onSet }: SceneProps) {
  return (
    <>
      <p>
        <strong>On the canvas:</strong> “{paintingText(level, setup)}”
      </p>
      <p>
        {level.mode === 'finale-painting'
          ? 'One sea, two possible moods. Every word must match the mood you choose.'
          : level.mode === 'design-painting'
            ? 'Choose a place, then keep every word in that one place.'
            : 'Read the sentence aloud. Does every word fit the picture and its mood?'}
      </p>
      {!readOnly && (
        <button
          type="button"
          onClick={() => {
            for (const [key, value] of Object.entries(level.start))
              onSet(key, value);
          }}
        >
          Clear the canvas
        </button>
      )}
    </>
  );
}

export function Opening() {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#bfe8f5" />
          <stop offset="1" stopColor="#8fd45e" />
        </linearGradient>
      </defs>
      <rect width="480" height="180" fill={`url(#${id})`} />
      <circle
        cx="58"
        cy="42"
        r="24"
        fill="#f2b01e"
        stroke={ink}
        strokeWidth="2"
      />
      <path d="M0 146q110 -30 230 -12t250 -4v50H0z" fill="#7ec850" />
      <path
        d="M150 166l44 -132 44 132M136 132h116"
        fill="none"
        stroke="#7b5233"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <rect
        x="132"
        y="24"
        width="224"
        height="116"
        rx="8"
        fill="#fff8ec"
        stroke="#7b5233"
        strokeWidth="4"
      />
      <Label x={244} y={58} size={19}>
        As bright as a gold coin
      </Label>
      <Label x={244} y={88} size={17}>
        the pond shone like a mirror
      </Label>
      <g transform="translate(244 118)">
        {['#e74c3c', '#f2b01e', '#3cb371', '#2e8fb8'].map((colour, i) => (
          <circle
            key={colour}
            cx={-45 + i * 30}
            cy="0"
            r="9"
            fill={colour}
            stroke={ink}
            strokeWidth="1.5"
          />
        ))}
      </g>
      <Cleo x={414} y={66} scale={0.9} />
      <Label x={150} y={168} size={16}>
        Paint with words
      </Label>
    </>
  );
}

export function model({ level, setup }: ModelProps): Model3D {
  const [sky, ground, accent] = paletteFor(level);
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
  const ball = (x: number, y: number, z: number, s: number, color: string) =>
    solids.push({
      shape: 'sphere',
      at: [x, y, z],
      size: [s, s, s],
      color,
    });

  box(0, -0.12, 0, 5.8, 0.24, 3.6, ground);
  // Easel and canvas.
  box(-0.7, 1.05, -0.5, 2.3, 1.6, 0.12, '#fff8ec');
  box(-0.7, 1.05, -0.58, 2.5, 1.8, 0.08, '#7b5233');
  box(-1.55, 0.45, -0.35, 0.12, 1.1, 0.12, '#7b5233', [0, 0, 14]);
  box(0.15, 0.45, -0.35, 0.12, 1.1, 0.12, '#7b5233', [0, 0, -14]);
  // Painted motif on the canvas; its colour follows the chosen words.
  const chosen = Object.values(setup).map(String);
  const paintColours = ['#e74c3c', '#f2b01e', '#3cb371', '#2e8fb8', '#8a6fc9'];
  const wordHash = (word: string) =>
    [...word].reduce((sum, ch) => sum + ch.charCodeAt(0), word.length * 7);
  ball(-1.35, 1.45, -0.38, 0.42, accent);
  for (let i = 0; i < 4; i++) {
    const hash = wordHash(chosen[i % chosen.length] ?? '');
    box(
      -0.85 + (i % 2) * 0.75,
      1.32 - Math.floor(i / 2) * 0.55,
      -0.38,
      0.34 + (hash % 5) * 0.09,
      0.16,
      0.06,
      paintColours[(hash + i) % paintColours.length],
    );
  }
  // Palette blobs.
  paintColours.forEach((colour, i) =>
    ball(0.85 + i * 0.24, 0.32, 0.85, 0.17, colour),
  );
  box(1.32, 0.2, 0.85, 1.25, 0.1, 0.55, '#d9a05b');
  // Cleo: body, head, eye turrets and curled tail.
  solids.push({
    shape: 'capsule',
    at: [1.95, 0.62, 0.25],
    size: [0.55, 1.25, 0.55],
    color: '#3cb371',
  });
  ball(1.95, 1.48, 0.25, 0.58, '#57c785');
  ball(1.78, 1.6, 0.02, 0.2, '#2e9e5b');
  ball(2.12, 1.6, 0.02, 0.2, '#2e9e5b');
  solids.push({
    shape: 'torus',
    at: [2.5, 0.42, 0.55],
    size: [0.55, 0.14, 0.55],
    color: '#2e9e5b',
    turn: [0, 70, 0],
  });
  // Paint pots along the front.
  paintColours.forEach((colour, i) => {
    solids.push({
      shape: 'cylinder',
      at: [-2.1 + i * 0.42, 0.18, 1.05],
      size: [0.32, 0.36, 0.32],
      color: colour,
    });
  });

  return {
    solids: solids.slice(0, 260),
    focus: [0, 0.85, 0],
    distance: 7.5,
    sky,
    horizon: ground,
    lighting: 'studio',
    lamps: [{ at: [0, 2.6, 1.6], color: '#fff2cc', power: 1.2, reach: 6 }],
  };
}
