import { useId } from 'react';
import type { Model3D, Solid } from '@/lib/three-d/model';
import { paintingText } from '@/lib/games/simile-studio';
import { Label, ink, type ModelProps, type SceneProps } from '../scene-kit';
import { Room } from './backdrops';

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
  return lines;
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

/** What each level's picture shows, inside a 252 by 78 canvas. */
function Subject({ level, setup }: Pick<SceneProps, 'level' | 'setup'>) {
  const line = {
    stroke: ink,
    strokeWidth: 1.6,
    strokeLinejoin: 'round',
    strokeLinecap: 'round',
  } as const;
  const sun = (x: number, y: number) => (
    <g>
      <circle cx={x} cy={y} r="24" fill="#ffd94d" opacity=".35" />
      <circle cx={x} cy={y} r="13" fill="#f7b928" />
    </g>
  );
  const moon = (
    <path d="M206 12a14 14 0 1 0 12 22a11 11 0 1 1-12-22z" fill="#fff3c4" />
  );
  switch (level.id.replace('simile-studio-', '')) {
    case 'l1':
      return (
        <>
          {sun(44, 22)}
          <path d="M0 54q60-16 130-4t122-6v36H0z" fill="#8fd062" />
          <ellipse cx="164" cy="64" rx="52" ry="9" fill="#cdeefa" {...line} />
          <path d="M136 62h26M166 67h24" stroke="#fff" strokeWidth="2.5" />
          {[24, 48, 78, 232].map((x, k) => (
            <g key={x} transform={`translate(${x} ${66 - (k % 2) * 6})`}>
              <path d="M0 0v10" stroke="#3c8a3a" strokeWidth="2.5" />
              <circle r="5" fill={k % 2 ? '#e86a92' : '#fff'} />
              <circle r="2" fill="#f2b01e" />
            </g>
          ))}
        </>
      );
    case 'l2':
      return (
        <>
          {moon}
          <path d="M0 48h252v30H0z" fill="#31508a" />
          <path
            d="M184 54h50M194 61h32M200 68h20"
            stroke="#fff3c4"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity=".8"
          />
          <path
            d="M14 60q10-6 20 0t20 0M84 68q10-6 20 0t20 0M120 56q10-6 20 0t20 0"
            fill="none"
            stroke="#a9c4ec"
            strokeWidth="2"
          />
          {[22, 60, 96, 140, 168].map((x, k) => (
            <circle key={x} cx={x} cy={12 + (k % 3) * 9} r="1.8" fill="#fff" />
          ))}
        </>
      );
    case 'l3':
      return (
        <>
          <path d="M0 56q70-14 140-2t112-6v30H0z" fill="#8fd062" />
          <path
            d="M20 46v30M56 46v30M92 46v30M128 46v30M12 54h126M12 66h126"
            stroke="#a87b50"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <g transform="translate(150 30) rotate(-8)">
            <path d="M-46-4q-24 0-30 14q18 6 34-4z" fill="#f08a3c" {...line} />
            <path d="M-76 10q8-8 14-6l-2 8z" fill="#fff" />
            <path
              d="M-44 0q22-12 44-6l14-12 4 8 12 8-10 6q-14 10-34 8t-30-12z"
              fill="#f08a3c"
              {...line}
            />
            <path
              d="M-34 6l-14 14M-26 8l-8 14M4 4l18 12M-4 6l12 16"
              stroke={ink}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <circle cx="17" cy="-4" r="1.7" fill={ink} />
          </g>
          <path
            d="M170 60h70M182 68h58"
            stroke="#fff"
            strokeWidth="7"
            strokeLinecap="round"
            opacity=".6"
          />
        </>
      );
    case 'l4':
      return (
        <>
          <path
            d="M0 0h252v14l-14 16-10-14-16 24-14-22-18 12-16-16-20 20-16-18-22 26-14-24-20 14-18-18-16 22-18-20-20 18z"
            fill="#352d44"
          />
          <path d="M0 66q120-14 252 0v12H0z" fill="#352d44" />
          <circle cx="72" cy="52" r="30" fill="#ffd36b" opacity=".35" />
          <g transform="translate(60 50)">
            <path d="M-7 4h14l4 18h-22z" fill="#e86a92" {...line} />
            <circle cy="-3" r="8" fill="#c98a5e" {...line} />
            <path d="M-8-5q0-9 8-8t8 8q-8-5-16 0z" fill="#3a2418" />
            <path d="M7 8l8-3v4" fill="none" {...line} />
            <path d="M13 5h6v8h-6z" fill="#ffe28a" {...line} />
          </g>
          <path
            d="M128 72q2-34 24-34t26 34zM178 72q4-24 22-24t22 24z"
            fill="#7b6f90"
            {...line}
          />
          <path
            d="M143 54q3 3 6 0M156 54q3 3 6 0M192 60q3 2 5 0M203 60q3 2 5 0M148 63q5 3 9 0"
            fill="none"
            {...line}
          />
        </>
      );
    case 'l5':
      return (
        <>
          <path
            d="M96 78q20-20 44-26t62-14l4 5q-40 10-52 18t-10 17z"
            fill="#8a8465"
          />
          <path d="M198 40v-16l12-9 12 9v16z" fill="#2a3630" stroke="#1b2520" />
          <path d="M206 28h7v7h-7z" fill="#ffd36b" />
          {[24, 66, 150, 240].map((x, k) => (
            <path
              key={x}
              transform={`translate(${x} 78) scale(${k % 2 ? -0.86 : 1} ${1 - (k % 2) * 0.12})`}
              d="M-6 0q4-18-2-32q-12-4-16-16M-6-28q0-18 8-30q0 12 4 16q8-4 10-16q4 16-10 26q0 18 4 32z"
              fill="#1f2c25"
              stroke="#1f2c25"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          ))}
        </>
      );
    case 'l6':
    case 'l8': {
      const storm = level.id.endsWith('l6') || setup.mood === 'stormy';
      const ship = level.id.endsWith('l6');
      return (
        <>
          {storm && (
            <path
              d="M0 0h252v12q-14 12-30 4-10 12-28 4-14 10-30 0-14 12-32 2-14 10-30-2-14 10-30 0-12 10-30 0-14 8-42-2z"
              fill="#55677a"
            />
          )}
          {!storm && sun(206, 24)}
          {ship && (
            <g transform="translate(118 48) rotate(-9)">
              <path d="M0 0v-40" stroke="#5d3d24" strokeWidth="4" />
              <path
                d="M3-38q30 8 26 28h-26zM-3-34q-22 8-20 24h20z"
                fill="#fff8ec"
                {...line}
              />
              <path
                d="M-42-2h84q-6 24-20 24h-44q-14 0-20-24z"
                fill="#8a4f2a"
                {...line}
              />
            </g>
          )}
          {storm ? (
            <path
              d="M0 60q16-22 36-8q-10 2-6 10q26 2 44-12q14-10 28 0q-8 2-6 9q24 4 46-9q18-12 32 0q-8 2-6 9q30 2 84-9v28H0z"
              fill="#1f6f97"
              stroke="#e3f6fc"
              strokeWidth="2.5"
            />
          ) : (
            <>
              <path d="M0 50h252v28H0z" fill="#5fb3d6" />
              <path
                d="M184 56h44M192 63h28M20 62h40M90 70h52"
                stroke="#fff"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity=".7"
              />
            </>
          )}
        </>
      );
    }
    case 'l7':
      return (
        <>
          <path
            d="M0 10h16v8h12v-8h16v8h12v-8h16v8h12v-8h16v8h12v-8h16v8h12v-8h16v8h12v-8h16v8h12v-8h16v8h12v-8h20v68H0z"
            fill="#857a98"
            stroke="#5b5270"
            strokeWidth="1.5"
          />
          <path d="M92 78V46a22 22 0 0 1 44 0v32z" fill="#2c2438" />
          <path d="M28 34h12v18H28zM200 34h12v18h-12z" fill="#ffd36b" />
          <g transform="translate(172 58)">
            <path d="M-6 2h12l3 18H-9z" fill="#3a86c8" {...line} />
            <circle cy="-5" r="7.5" fill="#e8b48c" {...line} />
            <path d="M-8-6q0-8 8-8t8 8q-8-4-16 0z" fill="#7a4a28" />
          </g>
          <g transform="translate(66 20)">
            <path d="M-9 8q0-16 9-16t9 16z" fill="#f2b01e" {...line} />
            <circle cy="10" r="3" fill="#a87b1e" {...line} />
          </g>
        </>
      );
    case 'r1':
      return (
        <>
          <path d="M0 60q80-14 160-2t92-4v24H0z" fill="#fff" />
          <path d="M92 34h84v32H92z" fill="#b5613f" {...line} />
          <path
            d="M80 36l54-30 54 30q-10 6-18 0t-18 0-18 0-18 0-18 0-18 0z"
            fill="#fff"
            {...line}
          />
          <path
            d="M98 39l3 14 3-14zM114 39l3 11 3-11zM146 39l3 15 3-15zM162 39l3 11 3-11z"
            fill="#c5e8f8"
            stroke="#6fa9c9"
          />
          <path d="M126 46h16v20h-16z" fill="#7a4a28" {...line} />
          {[18, 44, 66, 200, 222, 240].map((x, k) => (
            <circle key={x} cx={x} cy={14 + (k % 3) * 14} r="2.6" fill="#fff" />
          ))}
        </>
      );
    case 'r2':
      return (
        <>
          <path
            d="M20 78V40h8v6h8v-6h8v6h10V24h7v6h8v-6h8v22h10v-6h8v6h8v-6h8v38z"
            fill="#6a4a6e"
            {...line}
          />
          <path
            d="M30 66v-8a5 5 0 0 1 10 0v8zM60 48v-7a5 5 0 0 1 10 0v7zM88 66v-8a5 5 0 0 1 10 0v8z"
            fill="#7fe0d2"
            {...line}
          />
          <g transform="translate(176 34) rotate(-6)">
            <path
              d="M2-2q14-30 44-26q-8 6-6 14-10-2-14 6-10-2-16 10zM-6-2q-4-28-28-28q4 8 0 14 8 2 8 10 8 0 14 8z"
              fill="#c0392b"
              {...line}
            />
            <path
              d="M-46 12q-10-4-14 2 2 8 16 6 4 8 26 6 30 2 46-12q14-10 26-4-8-14-28-6-14 6-30 4-18-8-30-2z"
              fill="#3f9e5a"
              {...line}
            />
            <circle cx="-46" cy="13" r="1.8" fill={ink} />
            <path d="M-62 18l-22 4 14-8-14-4 20 2z" fill="#ff9a3c" />
          </g>
        </>
      );
    case 'r3':
      return (
        <>
          <path
            d="M0 14q126 30 252 0"
            stroke="#fff3c4"
            strokeWidth="2"
            fill="none"
          />
          {[30, 78, 126, 174, 222].map((x, k) => (
            <g
              key={x}
              transform={`translate(${x} ${[20, 27, 29, 27, 20][k]}) rotate(${k % 2 ? 10 : -10})`}
            >
              <circle cy="10" r="17" fill="#ffd36b" opacity=".35" />
              <ellipse cy="10" rx="10" ry="11" fill="#f7b928" {...line} />
              <path d="M-5-1h10M-5 21h10" {...line} strokeWidth="3" />
            </g>
          ))}
          <path
            d="M0 78V60h34v-8h30v10h40v-8h34v10h36V52h36v8h42v18z"
            fill="#3c2f66"
          />
        </>
      );
    case 'bonus':
      return (
        <>
          <circle cx="126" cy="54" r="34" fill="#ffd94d" opacity=".5" />
          <path
            d="M0 78V62l22-12 22 12h22l20-14 20 14h40l22-14 22 14h20l22-12 20 10v18z"
            fill="#6b3b4a"
          />
          <g transform="translate(126 34)">
            <path
              d="M0 4q-20-26-62-24 10 10 24 12-8 4-14 4 14 12 34 10-6 6-12 6 16 6 30-4zM0 4q20-26 62-24-10 10-24 12 8 4 14 4-14 12-34 10 6 6 12 6-16 6-30-4z"
              fill="#ff7a2e"
              stroke="#a33d05"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M0 6q-10 14-4 32 2-8 4-12 2 6 4 12 6-18-4-32z"
              fill="#f7b928"
              stroke="#a33d05"
            />
            <path
              d="M-6 6q-2-20 6-24t6 24q-6 6-12 0z"
              fill="#ffb23e"
              stroke="#a33d05"
              strokeWidth="1.6"
            />
            <path d="M5-14l9 2-8 3z" fill="#f2b01e" stroke="#a33d05" />
            <circle cx="2" cy="-13" r="1.5" fill={ink} />
          </g>
        </>
      );
    default:
      return (
        <>
          {sun(206, 24)}
          <path d="M0 58q64-26 130-6t122-10v36H0z" fill="#8fd062" />
          <path d="M34 58q8-26 26-26t26 26z" fill="#5fae5a" />
        </>
      );
  }
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const id = useId();
  const [sky, ground] = paletteFor(level);
  const lines = wrap(paintingText(level, setup), 34);
  const solved = outcome === 'solved';
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset="1" stopColor={ground} stopOpacity=".75" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <rect width="252" height="78" rx="4" />
        </clipPath>
      </defs>
      <Room look="studio" floor={214} />
      {/* Easel, with the painting above the words that made it */}
      <path
        d="M150 206l-28 40M302 206l28 40M226 210v26"
        stroke="#7b5233"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <rect
        x="88"
        y="8"
        width="276"
        height="198"
        rx="8"
        fill="#fff8ec"
        stroke="#7b5233"
        strokeWidth="4"
      />
      <g
        transform="translate(100 18)"
        clipPath={`url(#${id}c)`}
        style={solved ? undefined : { filter: 'grayscale(1)', opacity: 0.5 }}
      >
        <rect width="252" height="78" fill={`url(#${id})`} />
        <Subject level={level} setup={setup} />
      </g>
      <text
        x="226"
        textAnchor="middle"
        fontSize="14.5"
        fontWeight="700"
        fill={ink}
      >
        {lines.map((line, i) => (
          <tspan key={i} x="226" y={156 + (i - (lines.length - 1) / 2) * 18}>
            {line}
          </tspan>
        ))}
      </text>
      <rect x="80" y="200" width="292" height="9" rx="4" fill="#8a5a33" />
      {/* Paint pots on the shelf */}
      {['#e74c3c', '#f2b01e', '#3cb371', '#2e8fb8'].map((colour, i) => (
        <g
          key={colour}
          transform={`translate(${24 + (i % 2) * 34} ${130 + (i > 1 ? 58 : 0)})`}
        >
          <path
            d="M-11 0h22l-2 22h-18z"
            fill="#eef2f4"
            stroke={ink}
            strokeWidth="1.6"
          />
          <ellipse
            rx="11"
            ry="4"
            fill={colour}
            stroke={ink}
            strokeWidth="1.6"
          />
          <path d="M-7 3q1 10 4 10t3-9z" fill={colour} />
        </g>
      ))}
      <path
        d="M6 153h70M6 211h70"
        stroke="#8a7fb3"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <Cleo x={424} y={112} />
      <Label x={226} y={253} size={14}>
        {level.mode === 'finale-painting'
          ? `Mood: ${String(setup.mood)}`
          : solved
            ? 'Your words brought it to life!'
            : 'Paint the sketch with words'}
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
