import { useId } from 'react';
import type { Model3D, Solid } from '@/lib/three-d/model';
import {
  sentenceForge,
  sentenceForgeBuilt,
  sentenceForgeChoices,
  sentenceForgePrompt,
} from '@/lib/games/sentence-forge';
import {
  Label,
  ink,
  list,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

const BLOCKS = [
  '#c0392b',
  '#2e7d6b',
  '#7b5ea7',
  '#d98a1f',
  '#3a86c8',
  '#b85c38',
];

const hash = (value: string) =>
  [...value].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);

function wrap(text: string, max: number): string[] {
  const lines: string[] = [''];
  for (const word of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > max) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines.slice(0, 4);
}

function Wrapped({
  x,
  y,
  text,
  size = 14,
  max = 42,
  fill = ink,
}: {
  x: number;
  y: number;
  text: string;
  size?: number;
  max?: number;
  fill?: string;
}) {
  const lines = wrap(text, max);
  return (
    <text
      x={x}
      y={y - ((lines.length - 1) * size * 1.15) / 2}
      textAnchor="middle"
      fontSize={size}
      fontWeight="700"
      fill={fill}
    >
      {lines.map((line, i) => (
        <tspan key={`${i}-${line}`} x={x} dy={i === 0 ? 0 : size * 1.15}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

/** Mabel the mole blacksmith with goggles, apron and hammer. */
function Mabel({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse
        cx="0"
        cy="28"
        rx="21"
        ry="25"
        fill="#4a4a55"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-13 16h26l4 34h-34z"
        fill="#8a5a33"
        stroke={ink}
        strokeWidth="1.5"
      />
      <circle
        cx="0"
        cy="-4"
        r="20"
        fill="#5d5d68"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="-17"
        cy="-18"
        r="6"
        fill="#4a4a55"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="17"
        cy="-18"
        r="6"
        fill="#4a4a55"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="7" rx="10" ry="8" fill="#d9a0a8" />
      <circle cx="-7" cy="-8" r="2.4" fill="#ffffff" />
      <circle cx="7" cy="-8" r="2.4" fill="#ffffff" />
      <circle cx="-6.6" cy="-7.6" r="1.2" fill={ink} />
      <circle cx="7.4" cy="-7.6" r="1.2" fill={ink} />
      <path
        d="M-20 -16q20 -10 40 0"
        stroke="#b8860b"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <circle
        cx="-8"
        cy="-17"
        r="6"
        fill="none"
        stroke="#b8860b"
        strokeWidth="2.5"
      />
      <circle
        cx="8"
        cy="-17"
        r="6"
        fill="none"
        stroke="#b8860b"
        strokeWidth="2.5"
      />
      <ellipse cx="0" cy="4" rx="4" ry="3" fill="#b85c70" />
      <path
        d="M-5 11q5 4 10 0"
        stroke={ink}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <g transform="translate(28 26) rotate(24)">
        <rect
          x="-3"
          y="0"
          width="6"
          height="26"
          fill="#8a5a33"
          stroke={ink}
          strokeWidth="1.5"
        />
        <rect
          x="-12"
          y="-12"
          width="24"
          height="13"
          rx="3"
          fill="#9aa5b1"
          stroke={ink}
          strokeWidth="1.5"
        />
      </g>
      <Label x={0} y={68} size={15}>
        Mabel
      </Label>
    </g>
  );
}

function Anvil({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-34 -12h44l22 8-22 8h-16v12h14v10h-44v-10h14v-12h-12z"
        fill="#5d6b7a"
        stroke={ink}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect
        x="-30"
        y="24"
        width="52"
        height="8"
        fill="#7b5233"
        stroke={ink}
        strokeWidth="1.5"
      />
    </g>
  );
}

export function Scene(props: SceneProps) {
  const { level, setup, onSet, readOnly, outcome } = props;
  const id = useId();
  const choices = sentenceForgeChoices(level, setup);
  const editable = !readOnly && outcome !== 'solved';
  const controls = sentenceForge.controls(level, setup);
  const solved = outcome === 'solved';
  const rowGap = choices.length > 3 ? 33 : 38;
  return (
    <>
      <defs>
        <linearGradient id={`${id}-forge`} x2="0" y2="1">
          <stop stopColor="#3a2e3f" />
          <stop offset="1" stopColor="#6b4a2f" />
        </linearGradient>
        <linearGradient id={`${id}-block`} x2="0" y2="1">
          <stop stopColor={solved ? '#c2540c' : '#5d6f82'} />
          <stop offset="1" stopColor={solved ? '#8f3a06' : '#3d4b5a'} />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop stopColor="#ff9a3c" stopOpacity={solved ? 0.75 : 0.4} />
          <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-coals`}>
          <stop stopColor="#ffd94d" />
          <stop offset="0.6" stopColor="#e67e22" />
          <stop offset="1" stopColor="#c0392b" />
        </radialGradient>
      </defs>
      <rect width="480" height="260" fill={`url(#${id}-forge)`} />
      {/* Stone wall, furnace and hanging tools */}
      <g stroke="#fff" strokeWidth="1.2" opacity=".07" fill="none">
        {list(9).map((i) => (
          <path
            key={i}
            d={`M0 ${i * 26}h480M${20 + (i % 2) * 34} ${i * 26}v26M${132 + (i % 2) * 30} ${i * 26}v26M${250 + (i % 2) * 34} ${i * 26}v26M${372 + (i % 2) * 30} ${i * 26}v26`}
          />
        ))}
      </g>
      <circle cx="424" cy="206" r="92" fill={`url(#${id}-glow)`} />
      <path
        d="M372 230v-34a52 52 0 0 1 104 0v34z"
        fill="#1f1826"
        stroke="#8c7466"
        strokeWidth="6"
      />
      <ellipse cx="424" cy="224" rx="44" ry="15" fill={`url(#${id}-coals)`} />
      <path
        d="M392 222q4-20 14-24q-2 12 8 14q0-20 14-30q-2 16 8 22q4-6 4-12q12 14 8 30z"
        fill="#ffb23e"
        opacity=".85"
      />
      <rect y="228" width="480" height="32" fill="#2e2433" />
      <path d="M0 229h480" stroke="#fff" opacity=".14" />
      <path d="M368 14h104" stroke="#8a5a33" strokeWidth="5" />
      <g stroke="#aab4bf" strokeWidth="4" strokeLinecap="round" fill="none">
        <path d="M384 16v26m-5 8l5-8 5 8" />
        <path d="M456 16v22a7 7 0 1 0 .1 0" />
      </g>
      <rect
        x="16"
        y="12"
        width="336"
        height="88"
        rx="10"
        fill="#fff8ec"
        stroke="#7b5233"
        strokeWidth="3"
      />
      <Wrapped
        x={184}
        y={60}
        text={
          level.mode === 'classes'
            ? sentenceForgePrompt(level)
            : sentenceForgeBuilt(level, setup).replace('Forged: ', '')
        }
        size={14.5}
        max={41}
      />
      <Mabel x={414} y={96} />
      {choices.map((choice, index) => {
        const y = 122 + index * rowGap;
        const control = controls.find((c) => c.key === choice.key);
        return (
          <g key={choice.key}>
            <rect
              x="18"
              y={y - 15}
              width="344"
              height="30"
              rx="7"
              fill={`url(#${id}-block)`}
              stroke={solved ? '#ffc07a' : ink}
              strokeWidth="2"
            />
            <circle
              cx="36"
              cy={y}
              r="6"
              fill="#fff8ec"
              stroke={ink}
              strokeWidth="1.5"
            />
            <Wrapped
              x={202}
              y={y + 5}
              text={choice.chosen}
              size={14}
              max={40}
              fill="#ffffff"
            />
            {editable && control?.kind === 'choice' && (
              <rect
                className="ls-game-touch"
                x="14"
                y={y - 16}
                width="352"
                height="32"
                fill="transparent"
                onClick={() => {
                  const at = control.options.findIndex(
                    (o) => o.value === choice.value,
                  );
                  onSet(
                    choice.key,
                    control.options[(at + 1) % control.options.length].value,
                  );
                }}
              />
            )}
          </g>
        );
      })}
      <Anvil x={414} y={194} />
      <Label x={414} y={248} size={13} fill="#fff8ec">
        {outcome === 'solved' ? 'Forged!' : 'Word blocks'}
      </Label>
    </>
  );
}

export function Tools(props: SceneProps) {
  const { level, setup, readOnly, outcome } = props;
  return (
    <>
      <p>{sentenceForgePrompt(level)}</p>
      <p aria-live={readOnly ? undefined : 'polite'}>
        <strong>{sentenceForgeBuilt(level, setup)}</strong>
      </p>
      {!readOnly && outcome !== 'solved' && (
        <p>Choose each word block below, or tap a block to change it.</p>
      )}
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
  box(0, -0.12, 0, 5.8, 0.24, 3.4, '#4a3a33');
  // Forge board behind the anvil.
  box(-0.7, 1.6, -1.1, 3.1, 1.15, 0.12, '#fff8ec');
  box(-1.9, 0.5, -1.1, 0.14, 1.05, 0.14, '#7b5233');
  box(0.5, 0.5, -1.1, 0.14, 1.05, 0.14, '#7b5233');
  // Glowing coals.
  for (let i = 0; i < 8; i++)
    solids.push({
      shape: 'sphere',
      at: [2.05 + (i % 4) * 0.28, 0.1 + Math.floor(i / 4) * 0.16, -0.75],
      size: [0.3, 0.24, 0.3],
      color: i % 2 ? '#e67e22' : '#ffd94d',
      glow: 0.7,
    });
  // Mabel the mole.
  solids.push({
    shape: 'capsule',
    at: [2.3, 0.62, 0.6],
    size: [0.55, 1.15, 0.55],
    color: '#4a4a55',
  });
  solids.push({
    shape: 'sphere',
    at: [2.3, 1.38, 0.6],
    size: [0.58, 0.58, 0.58],
    color: '#5d5d68',
  });
  solids.push({
    shape: 'sphere',
    at: [2.3, 1.3, 0.32],
    size: [0.34, 0.26, 0.24],
    color: '#d9a0a8',
  });
  box(2.3, 0.62, 0.34, 0.44, 0.72, 0.1, '#8a5a33');
  // Anvil.
  box(1.15, 0.42, 0.85, 0.95, 0.3, 0.42, '#5d6b7a');
  box(1.15, 0.18, 0.85, 0.4, 0.36, 0.36, '#46525f');
  box(1.15, 0.05, 0.85, 0.8, 0.1, 0.55, '#7b5233');
  // One stacked word block per choice; height and colour follow the choice.
  sentenceForgeChoices(level, setup).forEach((choice, index) => {
    const h = hash(choice.value);
    const height = 0.34 + (h % 4) * 0.16;
    box(
      -1.85 + index * 0.95,
      height / 2,
      0.62,
      0.78,
      height,
      0.55,
      BLOCKS[h % BLOCKS.length],
      [0, (h % 3) * 6 - 6, 0],
    );
    solids.push({
      shape: 'sphere',
      at: [-1.85 + index * 0.95, height + 0.12, 0.62],
      size: [0.2, 0.2, 0.2],
      color: '#fff8ec',
    });
  });
  return {
    solids: solids.slice(0, 260),
    focus: [0, 0.85, 0],
    distance: 7.5,
    sky: '#3a2e3f',
    horizon: '#6b4a2f',
    lighting: 'night',
    lamps: [
      { at: [2.4, 0.8, -0.4], color: '#ff9a3d', power: 2.2 },
      { at: [-2.2, 2.6, 2.0], color: '#ffe9a8', power: 0.9 },
    ],
  };
}

export function Opening() {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={`${id}-night`} x2="0" y2="1">
          <stop stopColor="#2e2433" />
          <stop offset="1" stopColor="#6b4a2f" />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop stopColor="#ffd94d" />
          <stop offset="1" stopColor="#c0392b" />
        </radialGradient>
      </defs>
      <rect width="480" height="180" fill={`url(#${id}-night)`} />
      <rect y="150" width="480" height="30" fill="#241b29" />
      <ellipse cx="76" cy="146" rx="58" ry="22" fill={`url(#${id}-glow)`} />
      <rect
        x="128"
        y="16"
        width="252"
        height="62"
        rx="10"
        fill="#fff8ec"
        stroke="#7b5233"
        strokeWidth="3"
      />
      <Label x={254} y={44} size={23}>
        The Sentence Forge
      </Label>
      <Label x={254} y={68} size={15}>
        Word classes · tense · joining
      </Label>
      {['noun', 'verb', 'because', 'dug'].map((word, index) => (
        <g key={word}>
          <rect
            x={128 + index * 62}
            y={104 + (index % 2) * 10}
            width="56"
            height="30"
            rx="7"
            fill={BLOCKS[index % BLOCKS.length]}
            stroke={ink}
            strokeWidth="2"
          />
          <Label
            x={156 + index * 62}
            y={124 + (index % 2) * 10}
            size={14}
            fill="#ffffff"
          >
            {word}
          </Label>
        </g>
      ))}
      <Anvil x={76} y={104} />
      <Mabel x={416} y={84} scale={0.92} />
    </>
  );
}
