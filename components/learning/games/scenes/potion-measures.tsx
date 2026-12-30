import {
  INGREDIENTS,
  LABELS,
  ingredientTwentieths,
} from '@/lib/games/potion-measures';
import type { Model3D } from '@/lib/three-d/model';
import {
  Label,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { bench, clamp } from './physics-kit';

const MOON = '#3a86c8';
const BERRY = '#c0397a';
const GLASS = '#eaf6fb';

/** Mina the owl, watching from her potion stall. */
function Mina({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="8" rx="27" ry="34" fill="#7a5c9e" />
      <ellipse cx="0" cy="18" rx="17" ry="22" fill="#e9ddf7" />
      <path d="M-24 -22l-8 -16 18 6zM24 -22l8 -16-18 6z" fill="#7a5c9e" />
      <circle cx="-11" cy="-12" r="11" fill="#fff" />
      <circle cx="11" cy="-12" r="11" fill="#fff" />
      <circle cx="-11" cy="-12" r="4.5" fill={ink} />
      <circle cx="11" cy="-12" r="4.5" fill={ink} />
      <circle
        cx="-11"
        cy="-12"
        r="13"
        fill="none"
        stroke="#b9770e"
        strokeWidth="3"
      />
      <circle
        cx="11"
        cy="-12"
        r="13"
        fill="none"
        stroke="#b9770e"
        strokeWidth="3"
      />
      <path d="M-5 -1l5 7 5 -7z" fill="#f2b01e" />
      <path d="M-27 2q-14 16 -6 30q12 -8 12 -24z" fill="#5d4480" />
      <path d="M27 2q14 16 6 30q-12 -8 -12 -24z" fill="#5d4480" />
      <path d="M-10 42v8M10 42v8" stroke="#b9770e" strokeWidth="4" />
      <Label x={0} y={70} size={15}>
        Mina
      </Label>
    </g>
  );
}

/** A bottle split into equal bands, filled from the bottom. */
function Bottle({
  x,
  parts,
  filled,
  colour = MOON,
  caption,
}: {
  x: number;
  parts: number;
  filled: number;
  colour?: string;
  caption: string;
}) {
  const top = 52;
  const height = 150;
  const band = height / parts;
  return (
    <g>
      <rect x={x + 22} y={30} width="26" height="22" rx="4" fill="#b9770e" />
      <rect
        x={x}
        y={top}
        width="70"
        height={height}
        rx="10"
        fill={GLASS}
        stroke={ink}
        strokeWidth="3"
      />
      {list(parts).map((i) => {
        const y = top + height - (i + 1) * band;
        const isFilled = i < filled;
        return (
          <g key={i}>
            <rect
              x={x + 3}
              y={y + 1}
              width="64"
              height={Math.max(1, band - 2)}
              fill={isFilled ? colour : '#ffffff'}
              opacity={isFilled ? 0.9 : 0.55}
            />
            {isFilled && (
              <circle
                cx={x + 20 + (i % 3) * 15}
                cy={y + band / 2}
                r="3.5"
                fill="#fff"
                opacity="0.8"
              />
            )}
            <line
              x1={x}
              x2={x + 70}
              y1={y}
              y2={y}
              stroke={ink}
              strokeWidth="1.6"
            />
          </g>
        );
      })}
      <Label x={x + 35} y={228} size={16}>
        {caption}
      </Label>
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);
  const background = (
    <>
      <rect width="480" height="260" fill="#f3ecfb" />
      <rect y="222" width="480" height="38" fill="#c9a86a" />
      <path
        d="M0 34q60 26 120 0t120 0 120 0 120 0"
        fill="none"
        stroke="#7a5c9e"
        strokeWidth="4"
      />
      {list(8).map((i) => (
        <circle
          key={i}
          cx={30 + i * 60}
          cy={44 + (i % 2) * 8}
          r="7"
          fill={i % 2 ? BERRY : '#f2b01e'}
        />
      ))}
      <Mina x={424} y={104} />
    </>
  );

  if (level.mode === 'pour') {
    const tenths = clamp(Number(setup.tenths) || 0, 0, 10);
    return (
      <>
        {background}
        <Bottle
          x={150}
          parts={10}
          filled={tenths}
          caption={`${tenths} tenths filled`}
        />
        <Label x={185} y={252} size={17}>
          {`Label: ${LABELS[String(setup.label)] ?? ''}`}
        </Label>
        {tested && outcome === 'solved' && (
          <Label x={424} y={196} size={16} fill="#2e7d32">
            Just right!
          </Label>
        )}
        <rect
          className="ls-game-touch"
          x="140"
          y="40"
          width="90"
          height="175"
          fill="transparent"
          onClick={() => onSet('tenths', tenths >= 10 ? 0 : tenths + 1)}
        />
      </>
    );
  }

  if (level.mode === 'bar') {
    const parts = clamp(Number(setup.parts) || 2, 2, 10);
    const shaded = clamp(Number(setup.shaded) || 0, 0, parts);
    return (
      <>
        {background}
        <Bottle
          x={110}
          parts={parts}
          filled={shaded}
          colour={BERRY}
          caption={`${shaded} of ${parts} parts`}
        />
        <Label x={300} y={110} size={19}>
          {`Label: ${LABELS[String(setup.label)] ?? ''}`}
        </Label>
        <Label x={300} y={142} size={16}>
          {`${parts} equal parts`}
        </Label>
        <rect
          className="ls-game-touch"
          x="100"
          y="40"
          width="90"
          height="175"
          fill="transparent"
          onClick={() => onSet('shaded', shaded >= parts ? 0 : shaded + 1)}
        />
      </>
    );
  }

  if (level.mode === 'unit') {
    const parts = clamp(Number(setup.parts) || 2, 2, 10);
    const shaded = clamp(Number(setup.shaded) || 0, 0, parts);
    return (
      <>
        {background}
        <Bottle
          x={70}
          parts={parts}
          filled={shaded}
          caption={`1/${parts} spoon`}
        />
        <Bottle
          x={230}
          parts={3}
          filled={1}
          colour={BERRY}
          caption="1/3 spoon"
        />
        <Label x={185} y={252} size={16}>
          {`1/${parts} is ${String(setup.verdict)} than 1/3`}
        </Label>
        <rect
          className="ls-game-touch"
          x="60"
          y="40"
          width="90"
          height="175"
          fill="transparent"
          onClick={() => onSet('parts', parts >= 10 ? 2 : parts + 1)}
        />
      </>
    );
  }

  if (level.mode === 'line') {
    const tenths = clamp(Number(setup.tenths) || 0, 0, 10);
    const x0 = 50;
    const step = 32;
    return (
      <>
        {background}
        <Label x={210} y={66} size={18}>
          Number line from 0 to 1
        </Label>
        <line
          x1={x0}
          x2={x0 + step * 10}
          y1="150"
          y2="150"
          stroke={ink}
          strokeWidth="4"
        />
        {list(11).map((i) => (
          <g key={i}>
            <line
              x1={x0 + i * step}
              x2={x0 + i * step}
              y1={i === 5 ? 122 : 136}
              y2="164"
              stroke={i === 5 ? BERRY : ink}
              strokeWidth={i === 5 ? 5 : 3}
            />
            <Label
              x={x0 + i * step}
              y={188}
              size={15}
              fill={i === 5 ? BERRY : ink}
            >
              {i === 0 ? '0' : i === 10 ? '1' : `${i}/10`}
            </Label>
          </g>
        ))}
        <Label x={x0 + 5 * step} y={108} size={16} fill={BERRY}>
          1/2
        </Label>
        <path
          d={`M${x0 + tenths * step - 13} 96h26l-13 24z`}
          fill="#f2b01e"
          stroke={ink}
          strokeWidth="2.5"
        />
        <Label x={210} y={228} size={17}>
          {`Marker at ${tenths}/10 — ${String(setup.verdict)} than 1/2`}
        </Label>
        <rect
          className="ls-game-touch"
          x="40"
          y="90"
          width="340"
          height="110"
          fill="transparent"
          onClick={() => onSet('tenths', tenths >= 10 ? 0 : tenths + 1)}
        />
      </>
    );
  }

  if (level.mode === 'mix' || level.mode === 'design') {
    const first = ingredientTwentieths(setup.first);
    const second = ingredientTwentieths(setup.second);
    const top = 52;
    const height = 150;
    const firstH = (Math.min(first, 20) / 20) * height;
    const secondH = (Math.min(second, 20 - Math.min(first, 20)) / 20) * height;
    return (
      <>
        {background}
        <rect x={172} y={30} width="26" height="22" rx="4" fill="#b9770e" />
        <rect
          x={150}
          y={top}
          width="70"
          height={height}
          rx="10"
          fill={GLASS}
          stroke={ink}
          strokeWidth="3"
        />
        <rect
          x={153}
          y={top + height - firstH}
          width="64"
          height={firstH}
          fill={BERRY}
          opacity="0.9"
        />
        <rect
          x={153}
          y={top + height - firstH - secondH}
          width="64"
          height={secondH}
          fill={MOON}
          opacity="0.9"
        />
        {list(9).map((i) => (
          <line
            key={i}
            x1="150"
            x2="220"
            y1={top + ((i + 1) * height) / 10}
            y2={top + ((i + 1) * height) / 10}
            stroke={ink}
            strokeWidth="1.4"
            opacity="0.6"
          />
        ))}
        <Label x={185} y={228} size={15}>
          {INGREDIENTS[String(setup.first)] ?? ''}
        </Label>
        <Label x={185} y={250} size={15}>
          {`+ ${INGREDIENTS[String(setup.second)] ?? ''}`}
        </Label>
        {tested && outcome === 'solved' && (
          <Label x={424} y={196} size={16} fill="#2e7d32">
            Full bottle!
          </Label>
        )}
      </>
    );
  }

  // amount: equal piles of berries, taken piles ringed
  const groups = clamp(Number(setup.groups) || 2, 2, 10);
  const each = clamp(Number(setup.each) || 0, 0, 10);
  const taken = clamp(Number(setup.taken) || 0, 0, 30);
  const takenPiles = each > 0 ? Math.min(groups, Math.round(taken / each)) : 0;
  return (
    <>
      {background}
      <Label x={200} y={40} size={18}>
        {`${level.goal.total} to share into ${groups} equal piles`}
      </Label>
      {list(groups).map((pile) => {
        const cols = Math.min(groups, 5);
        const row = Math.floor(pile / cols);
        const col = pile % cols;
        const cx = 70 + col * 72 + (groups > 5 && row === 1 ? 20 : 0);
        const cy = groups > 5 ? 108 + row * 84 : 150;
        return (
          <g key={pile}>
            <ellipse
              cx={cx}
              cy={cy + 34}
              rx="34"
              ry="11"
              fill="#e8dcc3"
              stroke="#b9770e"
              strokeWidth="3"
            />
            {pile < takenPiles && (
              <ellipse
                cx={cx}
                cy={cy + 8}
                rx="36"
                ry="40"
                fill="none"
                stroke="#2e7d32"
                strokeWidth="4"
                strokeDasharray="7 5"
              />
            )}
            {list(each).map((berry) => (
              <circle
                key={berry}
                cx={cx - 18 + (berry % 4) * 12}
                cy={cy + 24 - Math.floor(berry / 4) * 13}
                r="6"
                fill={berry % 2 ? BERRY : '#7a5c9e'}
                stroke={ink}
                strokeWidth="1.6"
              />
            ))}
            <Label x={cx} y={cy + 62} size={15}>
              {`${each}`}
            </Label>
          </g>
        );
      })}
      <Label x={200} y={252} size={16}>
        {`Taken for the potion: ${taken}`}
      </Label>
      <rect
        className="ls-game-touch"
        x="30"
        y="55"
        width="350"
        height="170"
        fill="transparent"
        onClick={() => onSet('each', each >= 10 ? 0 : each + 1)}
      />
    </>
  );
}

/** How full the main bottle is, as a share of the whole, for the 3D view. */
function fillShare(
  level: ModelProps['level'],
  setup: ModelProps['setup'],
): number {
  if (level.mode === 'pour' || level.mode === 'line')
    return clamp((Number(setup.tenths) || 0) / 10, 0, 1);
  if (level.mode === 'bar' || level.mode === 'unit') {
    const parts = Math.max(1, Number(setup.parts) || 1);
    return clamp((Number(setup.shaded) || 0) / parts, 0, 1);
  }
  if (level.mode === 'mix' || level.mode === 'design')
    return clamp(
      (ingredientTwentieths(setup.first) + ingredientTwentieths(setup.second)) /
        20,
      0,
      1,
    );
  const total = Math.max(1, Number(level.goal.total) || 1);
  return clamp((Number(setup.taken) || 0) / total, 0, 1);
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const { solids, box, disc, ball, cone } = bench();
  const share = fillShare(level, setup);
  // Stall table and backdrop shelf.
  box(0, 0.08, 0, 4.6, 0.16, 2.2, '#8a6238');
  box(0, 0.2, 0, 4.4, 0.08, 2.0, '#c9a86a');
  box(0, 1.55, -0.92, 4.4, 0.1, 0.34, '#7a5c9e');
  for (const x of [-2.05, 2.05])
    box(x, 0.85, -0.92, 0.12, 1.5, 0.12, '#5d4480');
  // Shelf bottles in potion colours.
  const shelfColours = [
    '#3a86c8',
    '#c0397a',
    '#2e9e6b',
    '#f2b01e',
    '#7a5c9e',
    '#e2603f',
  ];
  shelfColours.forEach((colour, i) => {
    const x = -1.75 + i * 0.7;
    disc(x, 1.82, -0.92, 0.34, 0.44, 0.34, colour, { clear: 0.25 });
    disc(x, 2.1, -0.92, 0.14, 0.14, 0.14, '#b9770e');
  });
  // Main measuring bottle: glass shell, liquid to the filled share, band rings.
  const bottleX = level.mode === 'unit' ? -0.85 : -0.35;
  disc(bottleX, 0.95, 0, 0.86, 1.42, 0.86, '#dff2fa', {
    clear: 0.72,
    rough: 0.15,
  });
  disc(bottleX, 1.74, 0, 0.4, 0.18, 0.4, '#b9770e');
  if (share > 0)
    disc(
      bottleX,
      0.24 + (share * 1.42) / 2,
      0,
      0.76,
      Math.max(0.05, share * 1.42),
      0.76,
      level.mode === 'bar' ? '#c0397a' : '#3a86c8',
      { glow: outcome === 'solved' ? 0.35 : 0.12 },
    );
  const bands =
    level.mode === 'bar' || level.mode === 'unit'
      ? clamp(Number(setup.parts) || 2, 2, 10)
      : 10;
  for (let i = 1; i < bands; i++)
    disc(bottleX, 0.24 + (i * 1.42) / bands, 0, 0.88, 0.025, 0.88, '#172b3a');
  if (level.mode === 'unit') {
    // The one-third comparison bottle.
    disc(0.85, 0.95, 0, 0.86, 1.42, 0.86, '#dff2fa', {
      clear: 0.72,
      rough: 0.15,
    });
    disc(0.85, 0.24 + 1.42 / 6, 0, 0.76, 1.42 / 3, 0.76, '#c0397a', {
      glow: 0.12,
    });
    for (let i = 1; i < 3; i++)
      disc(0.85, 0.24 + (i * 1.42) / 3, 0, 0.88, 0.025, 0.88, '#172b3a');
    disc(0.85, 1.74, 0, 0.4, 0.18, 0.4, '#b9770e');
  }
  if (level.mode === 'amount') {
    // Berry piles on the table; taken piles get a green ring.
    const groups = clamp(Number(setup.groups) || 2, 2, 10);
    const each = clamp(Number(setup.each) || 0, 0, 10);
    const taken = clamp(Number(setup.taken) || 0, 0, 30);
    const takenPiles =
      each > 0 ? Math.min(groups, Math.round(taken / each)) : 0;
    for (let pile = 0; pile < groups; pile++) {
      const x = 0.75 + (pile % 5) * 0.42;
      const z = pile < 5 ? 0.45 : -0.25;
      disc(
        x,
        0.28,
        z,
        0.36,
        0.07,
        0.36,
        pile < takenPiles ? '#2e7d32' : '#e8dcc3',
      );
      for (let berry = 0; berry < each; berry++)
        ball(
          x - 0.09 + (berry % 3) * 0.09,
          0.37 + Math.floor(berry / 6) * 0.09,
          z - 0.06 + (Math.floor(berry / 3) % 2) * 0.11,
          0.085,
          0.085,
          0.085,
          berry % 2 ? '#c0397a' : '#7a5c9e',
        );
    }
  }
  if (level.mode === 'line') {
    // Number-line rail with tenth pegs and a marker cone.
    box(0.75, 0.34, 0.55, 2.3, 0.09, 0.16, '#5d4480');
    for (let i = 0; i <= 10; i++)
      box(
        -0.35 + i * 0.22,
        0.46,
        0.55,
        0.035,
        0.16,
        0.035,
        i === 5 ? '#c0397a' : '#172b3a',
      );
    const tenths = clamp(Number(setup.tenths) || 0, 0, 10);
    cone(-0.35 + tenths * 0.22, 0.72, 0.55, 0.2, 0.3, 0.2, '#f2b01e', {
      turn: [0, 180],
      glow: 0.2,
    });
  }
  // Mina's perch post and a glowing star lantern.
  box(1.85, 0.75, -0.35, 0.14, 1.1, 0.14, '#8a6238');
  box(1.85, 1.34, -0.35, 0.62, 0.09, 0.14, '#8a6238');
  ball(1.85, 1.62, -0.35, 0.42, 0.5, 0.42, '#7a5c9e');
  ball(1.72, 1.72, -0.13, 0.13, 0.13, 0.06, '#ffffff');
  ball(1.98, 1.72, -0.13, 0.13, 0.13, 0.06, '#ffffff');
  cone(1.85, 1.58, -0.1, 0.12, 0.14, 0.12, '#f2b01e', { turn: [0, 90] });
  ball(-1.9, 1.15, 0.55, 0.24, 0.24, 0.24, '#ffd681', { glow: 0.55 });
  return {
    solids,
    focus: [0, 0.95, 0],
    distance: 5.2,
    sky: '#f3ecfb',
    horizon: '#e9ddf7',
    lighting: 'studio',
  };
}
