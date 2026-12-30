import type { ReactNode } from 'react';
import {
  DIRECTION_NAMES,
  compareLabel,
  parseCards,
  parseFrames,
} from '@/lib/games/rainline-radio';
import type { Model3D, Solid } from '@/lib/three-d/model';
import {
  Label,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

/**
 * The Rainline Radio Club — cosy sunlit school radio desk editing field recordings.
 * All <defs> IDs are prefixed with `rr-`.
 */

function StudioDefs() {
  return (
    <defs>
      <linearGradient id="rr-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#efe8d5" />
        <stop offset="100%" stopColor="#dfd3b6" />
      </linearGradient>
      <linearGradient id="rr-desk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#8c5a37" />
        <stop offset="100%" stopColor="#653d22" />
      </linearGradient>
      <linearGradient id="rr-water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#5cc0e8" />
        <stop offset="100%" stopColor="#267aa8" />
      </linearGradient>
      <pattern
        id="rr-old-water"
        width="6"
        height="6"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width="6" height="6" fill="#2c6f91" />
        <line x1="0" y1="0" x2="0" y2="6" stroke="#bce6f7" strokeWidth="1.5" />
      </pattern>
      <filter id="rr-shadow" x="-10%" y="-10%" width="125%" height="130%">
        <feDropShadow
          dx="0"
          dy="2.5"
          stdDeviation="2"
          floodColor="#231c14"
          floodOpacity="0.22"
        />
      </filter>
    </defs>
  );
}

function StudioDesk({
  misconception,
  children,
}: {
  misconception?: string | null;
  children?: ReactNode;
}) {
  return (
    <>
      <StudioDefs />
      {/* Acoustic studio backdrop */}
      <rect width="480" height="260" fill="url(#rr-wall)" />
      <rect x="0" y="0" width="480" height="24" fill="#3a6b60" />
      <rect
        x="14"
        y="4"
        width="54"
        height="16"
        rx="8"
        fill="#24473f"
        stroke="#7fa59b"
        strokeWidth="1"
      />
      <circle cx="24" cy="12" r="4.2" fill="#e05a47" />
      <Label x={47} y={15} size={8} fill="#fff7e8">
        ON AIR
      </Label>
      <Label x={78} y={16} size={11} anchor="start" fill="#fff7e8">
        REEDBANK STATION · STUDIO DESK
      </Label>
      {/* Walnut desk surface */}
      <rect x="0" y="214" width="480" height="46" fill="url(#rr-desk)" />
      <line
        x1="0"
        y1="214"
        x2="480"
        y2="214"
        stroke="#b98657"
        strokeWidth="2.5"
      />
      {/* Left Source Bay + Right Edit Console cards */}
      <g filter="url(#rr-shadow)">
        <rect
          x="18"
          y="34"
          width="214"
          height="172"
          rx="12"
          fill="#fffdf6"
          stroke="#85968e"
          strokeWidth="1.8"
        />
        <rect
          x="248"
          y="34"
          width="214"
          height="172"
          rx="12"
          fill="#fffdf6"
          stroke={misconception ? '#c93a2b' : '#3a6b60'}
          strokeWidth={misconception ? 2.5 : 1.8}
        />
      </g>
      <Label x={125} y={50} size={11} fill="#465c55">
        SOURCE RECORDING
      </Label>
      <Label
        x={355}
        y={50}
        size={11}
        fill={misconception ? '#c93a2b' : '#2a5a4f'}
      >
        {misconception ? '✎ CHECK YOUR EDIT' : 'BROADCAST EDIT'}
      </Label>
      {children}
    </>
  );
}

const DIR_ANGLES: Readonly<Record<string, number>> = {
  north: -90,
  east: 0,
  south: 90,
  west: 180,
};

function CompassVane({
  cx,
  cy,
  arrowDir,
  ribbonDir,
  label,
}: {
  cx: number;
  cy: number;
  arrowDir: string;
  ribbonDir?: string;
  label?: string;
}) {
  const rRad = ribbonDir
    ? ((DIR_ANGLES[ribbonDir] ?? 90) * Math.PI) / 180
    : null;
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {/* Outer brass bezel with cardinal labels outside the arrow sweep */}
      <circle r="40" fill="#f7f2e4" stroke="#8a6c39" strokeWidth="2.5" />
      <circle r="26" fill="#fffcf3" stroke="#cbb88c" strokeWidth="1.2" />
      <Label x={0} y={-29.5} size={9.5}>
        N
      </Label>
      <Label x={33} y={3.5} size={9.5}>
        E
      </Label>
      <Label x={0} y={36.5} size={9.5}>
        S
      </Label>
      <Label x={-33} y={3.5} size={9.5}>
        W
      </Label>
      {/* Ribbon streaming away from source (kept inside r=20) */}
      {rRad !== null && (
        <path
          d={`M0 0L${Math.cos(rRad) * 20} ${Math.sin(rRad) * 20}`}
          stroke="#e8772e"
          strokeWidth="3.8"
          strokeDasharray="4 2"
        />
      )}
      {/* Vane needle pointing into the wind (tip ends cleanly at r=22) */}
      <g transform={`rotate(${DIR_ANGLES[arrowDir] ?? -90})`}>
        <line
          x1="0"
          y1="0"
          x2="13"
          y2="0"
          stroke="#1d3557"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <polygon points="11,-6 22,0 11,6" fill="#1d3557" />
      </g>
      <circle r="4" fill="#d4a23d" stroke={ink} strokeWidth="1" />
      {label && (
        <Label x={0} y={54} size={10} fill="#465c55">
          {label}
        </Label>
      )}
    </g>
  );
}

export function Scene({
  level,
  setup,
  outcome,
  misconception,
  supported,
}: SceneProps) {
  const solved = outcome === 'solved';
  const tested = wasTested(outcome);
  const { mode, goal } = level;

  if (mode === 'gauge') {
    const target = Number(goal.target);
    const band = Number(setup.band);
    const hPx = (mm: number) => mm * 6;
    const unitLabel =
      setup.unit === 'mm' ? 'mm' : setup.unit === 'c' ? '°C' : 'min';

    return (
      <StudioDesk misconception={misconception}>
        {/* Source glass rain gauge 0..20 mm */}
        <g transform="translate(88, 66)">
          <rect
            x="0"
            y="0"
            width="44"
            height="120"
            rx="4"
            fill="#e6f2f7"
            stroke="#2c5368"
            strokeWidth="2"
          />
          <rect
            x="2"
            y={120 - hPx(target)}
            width="40"
            height={hPx(target)}
            fill="url(#rr-water)"
          />
          <line
            x1="2"
            y1={120 - hPx(target)}
            x2="42"
            y2={120 - hPx(target)}
            stroke="#ffffff"
            strokeWidth="2"
          />
          {/* Subtle glass specular reflection */}
          <rect
            x="33"
            y="6"
            width="4"
            height="108"
            rx="2"
            fill="#ffffff"
            opacity="0.28"
          />
          {[0, 5, 10, 15, 20].map((tick) => (
            <g key={tick}>
              <line
                x1="0"
                y1={120 - hPx(tick)}
                x2="12"
                y2={120 - hPx(tick)}
                stroke={ink}
                strokeWidth="1.5"
              />
              <Label x={-6} y={124 - hPx(tick)} size={10} anchor="end">
                {`${tick}`}
              </Label>
            </g>
          ))}
          {list(21).map((tick) =>
            tick % 5 !== 0 ? (
              <line
                key={tick}
                x1="0"
                y1={120 - hPx(tick)}
                x2="6"
                y2={120 - hPx(tick)}
                stroke={ink}
                strokeWidth="0.9"
              />
            ) : null,
          )}
        </g>
        {supported && (
          <line
            x1="132"
            y1={186 - hPx(target)}
            x2="318"
            y2={186 - hPx(target)}
            stroke="#e8772e"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
        )}
        {/* Editable paper band */}
        <g transform="translate(322, 66)">
          <rect
            x="0"
            y="0"
            width="48"
            height="120"
            rx="4"
            fill="#f3f4f6"
            stroke={ink}
            strokeWidth="1.8"
          />
          {[5, 10, 15].map((tick) => (
            <line
              key={tick}
              x1="2"
              y1={120 - hPx(tick)}
              x2="46"
              y2={120 - hPx(tick)}
              stroke="#cbd5e1"
              strokeWidth="0.9"
              strokeDasharray="2 2"
            />
          ))}
          <rect
            x="2"
            y={120 - hPx(band)}
            width="44"
            height={hPx(band)}
            fill={solved ? '#2a9d8f' : '#e8772e'}
          />
          <Label x={24} y={136} size={12} fill={solved ? '#1d6b3a' : ink}>
            {`${band} ${unitLabel}`}
          </Label>
        </g>
      </StudioDesk>
    );
  }

  if (mode === 'vane') {
    const arrow = String(goal.arrow);
    const ribbon = String(goal.ribbon);
    const turns = Number(goal.turns);
    const mins = Number(goal.minutes);

    return (
      <StudioDesk misconception={misconception}>
        <CompassVane
          cx={125}
          cy={106}
          arrowDir={arrow}
          ribbonDir={ribbon}
          label={`Tape: ${turns} turns / ${mins} min`}
        />
        {/* Punched cup-pass strip */}
        <g transform="translate(38, 174)">
          <rect
            width="174"
            height="22"
            rx="4"
            fill="#f2e4c7"
            stroke="#8a6c39"
            strokeWidth="1.3"
          />
          {list(Math.min(turns, 18)).map((i) => (
            <circle key={i} cx={9 + i * 9} cy={11} r="2.7" fill={ink} />
          ))}
        </g>
        {/* Editable studio compass */}
        <CompassVane
          cx={355}
          cy={106}
          arrowDir={String(setup.dir)}
          label={`Dial: ${DIRECTION_NAMES[String(setup.dir)]}`}
        />
        <g transform="translate(278, 172)">
          <rect
            width="154"
            height="24"
            rx="6"
            fill={solved ? '#e5f6ed' : '#eef3f9'}
            stroke={solved ? '#1d6b3a' : ink}
            strokeWidth="1.5"
          />
          <Label x={77} y={16} size={12} fill={solved ? '#1d6b3a' : ink}>
            {`${setup.rate} turns / minute`}
          </Label>
        </g>
        {supported && mins > 1 && (
          <Label x={240} y={240} size={12} fill="#fff7e8">
            {`Share ${turns} turns across ${mins} equal minute trays!`}
          </Label>
        )}
      </StudioDesk>
    );
  }

  if (mode === 'cut') {
    const frames = parseFrames(level);
    const startMm = Number(goal.startMm ?? 0);
    const band = Number(setup.band);

    return (
      <StudioDesk misconception={misconception}>
        {/* Three hanging film frames */}
        {frames.map((frame, i) => {
          const cutStr = String(setup.cut);
          const picked = cutStr.includes(frame.id);
          return (
            <g key={frame.id} transform={`translate(${28 + i * 66}, 64)`}>
              <rect
                width="60"
                height="96"
                rx="6"
                fill={picked ? '#fff4d6' : '#f1f5f9'}
                stroke={picked ? '#e8772e' : '#64748b'}
                strokeWidth={picked ? 2.5 : 1.5}
              />
              <Label x={30} y={16} size={12}>
                {frame.id}
              </Label>
              <Label x={30} y={32} size={9} fill="#475569">
                {frame.label}
              </Label>
              {/* Miniature gauge inside frame */}
              <rect
                x="20"
                y="40"
                width="20"
                height="44"
                rx="2"
                fill="#e6f2f7"
                stroke={ink}
                strokeWidth="1.2"
              />
              {startMm > 0 && (
                <rect
                  x="21"
                  y={84 - Math.min(42, startMm * 1.3)}
                  width="18"
                  height={Math.min(42, startMm * 1.3)}
                  fill="url(#rr-old-water)"
                />
              )}
              {frame.mm > startMm && (
                <rect
                  x="21"
                  y={84 - Math.min(42, frame.mm * 1.3)}
                  width="18"
                  height={Math.min(42, (frame.mm - startMm) * 1.3)}
                  fill="url(#rr-water)"
                />
              )}
              <Label x={30} y={94} size={9} fill={ink}>
                {`${frame.mm} mm`}
              </Label>
            </g>
          );
        })}
        <Label x={125} y={182} size={11} fill="#465c55">
          {startMm > 0
            ? `Hatched = ${startMm} mm already in tube`
            : 'Pick matching morning frames'}
        </Label>
        {/* Editable cut & rainfall band */}
        <g transform="translate(274, 72)">
          <rect
            width="162"
            height="114"
            rx="8"
            fill="#f7f2e4"
            stroke="#8a6c39"
            strokeWidth="1.5"
          />
          <Label x={81} y={24} size={13}>
            {`Interval: ${String(setup.cut)}`}
          </Label>
          <rect
            x="30"
            y="42"
            width="102"
            height="28"
            rx="6"
            fill="#e6f2f7"
            stroke={ink}
            strokeWidth="1.5"
          />
          <rect
            x="32"
            y="44"
            width={Math.min(98, (band / 40) * 98)}
            height="24"
            rx="4"
            fill={solved ? '#2a9d8f' : '#e8772e'}
          />
          <Label x={81} y={94} size={14} fill={solved ? '#1d6b3a' : ink}>
            {`New rain: ${band} mm`}
          </Label>
        </g>
        {tested && solved && (
          <Label x={240} y={240} size={12} fill="#fff7e8">
            Caption sealed for Reedbank Station!
          </Label>
        )}
      </StudioDesk>
    );
  }

  if (mode === 'join') {
    return (
      <StudioDesk misconception={misconception}>
        <CompassVane
          cx={125}
          cy={104}
          arrowDir={String(goal.arrow)}
          ribbonDir={String(goal.ribbon)}
        />
        <g transform="translate(28, 162)">
          <rect
            width="92"
            height="34"
            rx="6"
            fill="#f2e4c7"
            stroke="#8a6c39"
            strokeWidth="1.3"
          />
          <Label x={46} y={14} size={10}>
            Strip 1: 1 min
          </Label>
          <Label x={46} y={28} size={11}>
            12 turns
          </Label>
        </g>
        <g transform="translate(128, 162)">
          <rect
            width="94"
            height="34"
            rx="6"
            fill="#f2e4c7"
            stroke="#8a6c39"
            strokeWidth="1.3"
          />
          <Label x={47} y={14} size={10}>
            Strip 2: 2 min
          </Label>
          <Label x={47} y={28} size={11}>
            12 turns
          </Label>
        </g>
        <CompassVane
          cx={355}
          cy={104}
          arrowDir={String(setup.dir)}
          label={`Dial: ${DIRECTION_NAMES[String(setup.dir)]}`}
        />
        <g transform="translate(268, 168)">
          <rect
            width="174"
            height="28"
            rx="6"
            fill={solved ? '#e5f6ed' : '#eef3f9'}
            stroke={ink}
            strokeWidth="1.4"
          />
          <Label x={87} y={18} size={11} fill={solved ? '#1d6b3a' : ink}>
            {`${setup.mins} min total · ${setup.rate} rpm`}
          </Label>
        </g>
        {supported && (
          <Label x={240} y={240} size={11} fill="#fff7e8">
            3 minute columns: 12, 6 and 6 → 24 ÷ 3 = 8 turns per minute
          </Label>
        )}
      </StudioDesk>
    );
  }

  // compare mode (L5, L8, R3)
  const cards = parseCards(level);
  const today = Number(setup.today);
  const typical = Number(setup.typical);
  const barH = (t: number) => Math.max(8, (t - 18) * 6.5);

  return (
    <StudioDesk misconception={misconception}>
      {/* Source date & archive cards */}
      <Label x={125} y={70} size={11} fill="#1d3557">
        {String(goal.dateLabel)}
      </Label>
      <Label x={125} y={86} size={10} fill="#465c55">
        {String(goal.todayReadings)}
      </Label>
      {cards.map((card, i) => {
        const picked = setup.card === card.id;
        return (
          <g key={card.id} transform={`translate(30, ${98 + i * 33})`}>
            <rect
              width="190"
              height="27"
              rx="6"
              fill={picked ? '#fff4d6' : '#f1f5f9'}
              stroke={picked ? '#e8772e' : '#94a3b8'}
              strokeWidth={picked ? 2.2 : 1.2}
            />
            <Label x={95} y={17} size={10} fill={ink}>
              {`1991–2020 · ${card.label}`}
            </Label>
          </g>
        );
      })}
      {/* Dual Today vs Typical temperature bars */}
      <g transform="translate(274, 62)">
        {/* Subtle dashed °C reference lines */}
        {[20, 25, 30].map((deg) => {
          const y = 106 - barH(deg);
          return (
            <g key={deg}>
              <line
                x1="18"
                y1={y}
                x2="146"
                y2={y}
                stroke="#cbd5e1"
                strokeWidth="0.9"
                strokeDasharray="3 3"
              />
              <Label x={14} y={y + 3} size={8} anchor="end" fill="#64748b">
                {`${deg}°`}
              </Label>
            </g>
          );
        })}
        {/* Baseline */}
        <line x1="16" y1="106" x2="146" y2="106" stroke={ink} strokeWidth="2" />
        {/* Today bar */}
        <rect
          x="32"
          y={106 - barH(today)}
          width="38"
          height={barH(today)}
          rx="4"
          fill="#e8772e"
          stroke={ink}
          strokeWidth="1.5"
        />
        <Label x={51} y={100 - barH(today)} size={11}>
          {`${today}°`}
        </Label>
        <Label x={51} y={120} size={10}>
          Today
        </Label>
        {/* Typical bar */}
        <rect
          x="90"
          y={106 - barH(typical)}
          width="38"
          height={barH(typical)}
          rx="4"
          fill="#2a9d8f"
          stroke={ink}
          strokeWidth="1.5"
        />
        <Label x={109} y={100 - barH(typical)} size={11}>
          {`${typical}°`}
        </Label>
        <Label x={109} y={120} size={10}>
          Typical
        </Label>
        <Label x={81} y={136} size={10} fill={solved ? '#1d6b3a' : ink}>
          {`${compareLabel(today, typical)} · Gap: ${setup.gap} °C`}
        </Label>
      </g>
    </StudioDesk>
  );
}

const box = (
  at: Solid['at'],
  size: Solid['size'],
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({ shape: 'box', at, size, color, ...extra });

/** The Rainline Radio Club broadcast desk as a 3D tabletop scene. */
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const solved = outcome === 'solved';
  const solids: Solid[] = [
    // Walnut desk + warm front trim
    box([0, -0.08, 0], [3.8, 0.16, 1.9], '#7c4f2e'),
    box([0, -0.02, 0.94], [3.8, 0.05, 0.06], '#b98657'),
    // Acoustic sage back panel + brass top rail
    box([0, 0.72, -0.84], [3.8, 1.44, 0.08], '#3a6b60'),
    box([0, 1.46, -0.83], [3.8, 0.05, 0.12], '#8a6c39', { metal: true }),
    // Compact reel-to-reel tape deck resting on the far left of the desk
    box([-1.22, 0.34, -0.35], [0.92, 0.68, 0.42], '#2c3d3b'),
    box([-1.22, 0.06, -0.13], [0.84, 0.1, 0.04], '#475569', { metal: true }),
    {
      shape: 'cylinder',
      at: [-1.44, 0.44, -0.1],
      size: [0.34, 0.05, 0.34],
      color: '#1e293b',
      turn: [0, 90],
    },
    {
      shape: 'cylinder',
      at: [-1.0, 0.44, -0.1],
      size: [0.34, 0.05, 0.34],
      color: '#1e293b',
      turn: [0, 90],
    },
    {
      shape: 'cylinder',
      at: [-1.44, 0.44, -0.07],
      size: [0.1, 0.04, 0.1],
      color: '#d4a23d',
      metal: true,
      turn: [0, 90],
    },
    {
      shape: 'cylinder',
      at: [-1.0, 0.44, -0.07],
      size: [0.1, 0.04, 0.1],
      color: '#d4a23d',
      metal: true,
      turn: [0, 90],
    },
    // Mounted ON AIR lamp box on acoustic wall
    box([1.18, 1.12, -0.74], [0.56, 0.22, 0.14], '#24473f'),
    box(
      [1.18, 1.12, -0.66],
      [0.46, 0.14, 0.04],
      solved ? '#2a9d8f' : '#e05a47',
      {
        glow: solved ? 0.85 : 0.65,
      },
    ),
    // Vintage studio microphone stand on right corner
    {
      shape: 'cylinder',
      at: [1.34, 0.04, 0.28],
      size: [0.34, 0.06, 0.34],
      color: '#334155',
      metal: true,
    },
    {
      shape: 'cylinder',
      at: [1.34, 0.3, 0.28],
      size: [0.05, 0.48, 0.05],
      color: '#94a3b8',
      metal: true,
    },
    {
      shape: 'sphere',
      at: [1.34, 0.62, 0.28],
      size: [0.18, 0.24, 0.18],
      color: '#475569',
      metal: true,
    },
  ];

  if (level.mode === 'gauge' || level.mode === 'cut') {
    const band = Number(setup.band ?? 0);
    const maxMm = level.mode === 'gauge' ? 20 : 40;
    const sourceMm = Number(
      level.mode === 'gauge'
        ? (level.goal.target ?? 13)
        : (parseFrames(level).at(-1)?.mm ?? 20),
    );
    const srcH = Math.max(0.06, (sourceMm / maxMm) * 0.92);
    const editH = Math.max(0.06, (band / maxMm) * 0.92);
    // Source glass rain gauge on brass plinth
    solids.push(
      box([-0.24, 0.04, 0.18], [0.46, 0.08, 0.46], '#8a6c39', { metal: true }),
    );
    solids.push(
      box([-0.24, 0.56, 0.18], [0.36, 0.96, 0.36], '#d8edf5', { clear: 0.65 }),
    );
    solids.push(
      box([-0.24, 0.08 + srcH / 2, 0.18], [0.3, srcH, 0.3], '#267aa8'),
    );
    // Broadcast edit column on dark stand
    solids.push(
      box([0.52, 0.04, 0.18], [0.46, 0.08, 0.46], '#334155', { metal: true }),
    );
    solids.push(
      box(
        [0.52, 0.08 + editH / 2, 0.18],
        [0.32, editH, 0.32],
        solved ? '#2a9d8f' : '#e8772e',
      ),
    );
  } else if (level.mode === 'compare') {
    const tH = Math.max(0.12, ((Number(setup.today) - 18) / 14) * 0.9);
    const aH = Math.max(0.12, ((Number(setup.typical) - 18) / 14) * 0.9);
    solids.push(box([-0.15, tH / 2, 0.18], [0.38, tH, 0.38], '#e8772e'));
    solids.push(box([0.45, aH / 2, 0.18], [0.38, aH, 0.38], '#2a9d8f'));
  } else {
    solids.push({
      shape: 'cylinder',
      at: [0.22, 0.08, 0.2],
      size: [0.85, 0.08, 0.85],
      color: '#f7f2e4',
    });
    const angle =
      setup.dir === 'east'
        ? -90
        : setup.dir === 'south'
          ? 180
          : setup.dir === 'west'
            ? 90
            : 0;
    solids.push(
      box([0.22, 0.2, 0.2], [0.08, 0.1, 0.65], '#1d3557', {
        turn: [angle, 0],
      }),
    );
  }

  return {
    solids,
    focus: [0, 0.42, 0],
    distance: 4.1,
    sky: '#efe8d5',
  };
}
