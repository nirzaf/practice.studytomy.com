import { agree } from '@/lib/games/words';
import type { Session } from '@/lib/games/engine';
import type { Level, Setup, Value } from '@/lib/games/types';

export interface SceneProps {
  /** Per-demonstration view controls, separate from the scored setup. */
  inspection?: Readonly<Record<string, number>>;
  onInspect?: (name: string, value: number) => void;
  previous?: Setup;
  comparison?: Setup;
  readOnly?: boolean;
  level: Level;
  setup: Setup;
  outcome: Session['outcome'];
  misconception: string | null;
  onSet: (key: string, value: Value) => void;
  /** True after two changed unsuccessful tests, when alternate visual support should appear. */
  supported?: boolean;
  /** Increments on every real test so scenes can track latest delivered snapshots. */
  runs?: number;
}

/** What a 3D model is drawn from: the same state as the flat picture. */
export type ModelProps = Pick<SceneProps, 'level' | 'setup' | 'outcome'>;

export const ink = '#172b3a';
export const list = (count: number) =>
  Array.from({ length: count }, (_, i) => i);

/** A soft pale edge keeps dark labels easy to read over scenery. */
const halo = {
  stroke: '#fff',
  strokeOpacity: 0.6,
  strokeWidth: 3.5,
  strokeLinejoin: 'round',
  paintOrder: 'stroke',
} as const;

export function Label({
  x,
  y,
  children,
  size = 17,
  fill = ink,
  anchor = 'middle',
}: {
  x: number;
  y: number;
  children: string;
  size?: number;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fontWeight="700"
      fill={fill}
      {...(fill === ink && halo)}
    >
      {agree(children)}
    </text>
  );
}

export function Arrow({
  from,
  to,
  color,
  dashed = false,
}: {
  from: readonly [number, number];
  to: readonly [number, number];
  color: string;
  dashed?: boolean;
}) {
  const angle = (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  return (
    <g>
      <line
        x1={from[0]}
        y1={from[1]}
        x2={to[0]}
        y2={to[1]}
        stroke={color}
        strokeWidth="6"
        strokeDasharray={dashed ? '8 7' : undefined}
      />
      <path
        d="M-4 -11L14 0L-4 11z"
        fill={color}
        transform={`translate(${to[0]} ${to[1]}) rotate(${angle})`}
      />
    </g>
  );
}

/** Evenly spread points that do not look like rows. */
export const scatter = (
  count: number,
  x: number,
  y: number,
  width: number,
  height: number,
) =>
  list(count).map(
    (i) =>
      [
        Math.round(x + ((0.5 + i * 0.7549) % 1) * width),
        Math.round(y + ((0.5 + i * 0.5698) % 1) * height),
      ] as const,
  );

/** True once the current setup has been tested, so results can be shown. */
export const wasTested = (outcome: Session['outcome']) => outcome !== 'none';

/** Two lines of text for short captions inside a scene. */
export function Lines({
  x,
  y,
  text,
  size = 15,
  width = 18,
  fill = ink,
}: {
  x: number;
  y: number;
  text: string;
  size?: number;
  /** The most characters to put on one line. */
  width?: number;
  fill?: string;
}) {
  const lines: string[] = [''];
  for (const word of agree(text).split(' ')) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > width) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={size}
      fontWeight="700"
      fill={fill}
      {...(fill === ink && halo)}
    >
      {lines.map((line, i) => (
        <tspan key={`${i}-${line}`} x={x} dy={i === 0 ? 0 : size * 1.2}>
          {line}
        </tspan>
      ))}
    </text>
  );
}
