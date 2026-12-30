import {
  ELEMENT_STRIP,
  elementByZ,
  sidesFor,
} from '@/lib/games/ten-shirt-derby';
import type { Model3D, Solid } from '@/lib/three-d/model';
import type { ModelProps, SceneProps } from '../scene-kit';
import { Shadow, Tab, ball3, box3, disc3, useSvgId } from './grade7-kit';
import { stick, table } from './grade7-props';

const torus3 = (
  at: readonly [number, number, number],
  d: number,
  tube: number,
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({ shape: 'torus', at, size: [d, tube, d], color, ...extra });

function ShirtRow({
  x,
  y,
  count,
  label,
  highlight,
}: {
  x: number;
  y: number;
  count: number;
  label: string;
  highlight?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        width="106"
        height="140"
        rx="11"
        fill="#103623"
        stroke={highlight ? '#6ee7a8' : '#7dd3a2'}
        strokeWidth={highlight ? 2.6 : 1.6}
      />
      <text
        x="53"
        y="18"
        textAnchor="middle"
        fontSize="9.5"
        fontWeight="800"
        fill="#dff8e8"
      >
        {label}
      </text>
      <text
        x="53"
        y="34"
        textAnchor="middle"
        fontSize="14.5"
        fontWeight="800"
        fill={count === 10 ? '#6ee7a8' : '#fde047'}
      >
        {count} e⁻
      </text>
      {Array.from({ length: Math.min(13, count) }, (_, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const cx = 24 + col * 29;
        const cy = 50 + row * 21;
        return (
          <g key={i} transform={`translate(${cx} ${cy})`}>
            {/* Shaped jersey icon */}
            <path
              d="M-7 -6 h14 l3 4 l-3 2 v6 h-14 v-6 l-3 -2z"
              fill="#e0f2fe"
              stroke="#0c4a6e"
              strokeWidth="1.1"
            />
            <text
              y="3"
              textAnchor="middle"
              fontSize="8.5"
              fontWeight="800"
              fill="#0c4a6e"
            >
              −
            </text>
          </g>
        );
      })}
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet, supported }: SceneProps) {
  const id = useSvgId('ts');
  const solved = outcome === 'solved';
  const failed = outcome === 'try-again';
  const isDraft = level.mode === 'draft';

  const sides = sidesFor(level, setup);
  const count = Number(setup.count ?? 0);
  const dir = String(setup.dir ?? 'right');
  const t = dir === 'right' ? count : -count;
  const leftE = isDraft ? Number(setup.p) : sides.leftZ - t;
  const rightE = isDraft ? 0 : sides.rightZ + t;
  const flag = Number(setup.flag ?? 0);
  const flagStr = flag > 0 ? `+${flag}` : String(flag);
  const trueRightCharge = sides.rightZ - rightE;

  return (
    <g>
      <defs>
        <pattern
          id={`${id}-turf`}
          width="40"
          height="260"
          patternUnits="userSpaceOnUse"
        >
          <rect width="20" height="260" fill="#1f6340" />
          <rect x="20" width="20" height="260" fill="#1a5436" />
        </pattern>
        <pattern
          id={`${id}-stripe`}
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="6" height="6" fill="#475569" />
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="6"
            stroke="#cbd5e1"
            strokeWidth="1.8"
          />
        </pattern>
      </defs>

      <rect x="0" y="0" width="480" height="260" fill={`url(#${id}-turf)`} />
      {/* Pitch chalk markings */}
      <rect
        x="12"
        y="12"
        width="456"
        height="206"
        rx="10"
        fill="none"
        stroke="#e8f5ee"
        strokeWidth="2.4"
        opacity="0.72"
      />
      <line
        x1="240"
        y1="12"
        x2="240"
        y2="218"
        stroke="#e8f5ee"
        strokeWidth="2"
        opacity="0.6"
      />
      <circle
        cx="240"
        cy="115"
        r="44"
        fill="none"
        stroke="#e8f5ee"
        strokeWidth="2"
        opacity="0.55"
      />

      {isDraft ? (
        <g>
          {/* Central nucleus circle */}
          <Shadow dy={4} opacity={0.28}>
            <circle cx="192" cy="115" r="78" />
          </Shadow>
          <circle
            cx="192"
            cy="115"
            r="78"
            fill="#0e3120"
            stroke={solved ? '#6ee7a8' : '#e8f5ee'}
            strokeWidth="3"
          />
          <text
            x="192"
            y="61"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="800"
            fill="#fde047"
          >
            {elementByZ(Number(setup.p))}-{Number(setup.p) + Number(setup.n)}{' '}
            (neutral)
          </text>
          {/* Protons (+) */}
          {Array.from({ length: Math.min(13, Number(setup.p)) }, (_, i) => (
            <g
              key={`p-${i}`}
              transform={`translate(${144 + (i % 5) * 24} ${80 + Math.floor(i / 5) * 21})`}
            >
              <circle r="9" fill="#ef4444" stroke="#fff" strokeWidth="1.3" />
              <text
                y="3.5"
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill="#fff"
              >
                +
              </text>
            </g>
          ))}
          {/* Striped neutrons counter pill */}
          <rect
            x="136"
            y="146"
            width="112"
            height="26"
            rx="13"
            fill={`url(#${id}-stripe)`}
            stroke="#f1f5f9"
            strokeWidth="1.6"
          />
          <rect
            x="148"
            y="150"
            width="88"
            height="18"
            rx="9"
            fill="#1e293b"
            opacity="0.88"
          />
          <text
            x="192"
            y="163"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill="#f8fafc"
          >
            {String(setup.n)} neutrons (0)
          </text>
          {supported && (
            <Tab
              x={192}
              y={182}
              text={`Z = p = ${String(setup.p)} · A = p + n = ${Number(setup.p) + Number(setup.n)}`}
              fill="#fef3d6"
              color="#1f2937"
              size={9}
              padding={3.5}
            />
          )}

          <ShirtRow
            x={340}
            y={44}
            count={Number(setup.p)}
            label="ELECTRON YARD"
            highlight={solved}
          />
        </g>
      ) : (
        <g>
          <ShirtRow
            x={22}
            y={54}
            count={leftE}
            label={`${sides.leftSym}-${sides.leftA} LEFT`}
            highlight={leftE === 10}
          />
          <Tab
            x={75}
            y={34}
            text={
              level.mode === 'switch'
                ? `Sub: ${String(setup.sub)}`
                : `p = ${sides.leftZ}`
            }
            fill="#0c4a6e"
            color="#fff"
            size={10}
            padding={4}
          />

          <ShirtRow
            x={352}
            y={54}
            count={rightE}
            label={`${sides.rightSym}-${sides.rightA} RIGHT`}
            highlight={rightE === 10}
          />
          <Tab
            x={405}
            y={34}
            text={`Flag: ${flagStr}`}
            fill={solved ? '#1d6b3a' : failed ? '#b45309' : '#92400e'}
            color="#fff"
            size={10.5}
            padding={4}
          />

          {/* Clickable passing arrow across pitch */}
          <g
            className="ls-game-touch"
            onClick={() => onSet('dir', dir === 'right' ? 'left' : 'right')}
          >
            <path
              d={
                dir === 'right' ? 'M 142 115 L 336 115' : 'M 336 115 L 142 115'
              }
              stroke={solved ? '#6ee7a8' : '#fde047'}
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <polygon
              points={
                dir === 'right'
                  ? '344,115 324,102 324,128'
                  : '136,115 156,102 156,128'
              }
              fill={solved ? '#6ee7a8' : '#fde047'}
            />
          </g>
          <Tab
            x={240}
            y={84}
            text={`Pass ${count} e⁻ ${dir === 'right' ? '→' : '←'}`}
            fill="#0f3321"
            color="#fde047"
            size={11}
            padding={5}
          />
          <text
            x="240"
            y="148"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill="#dcfce7"
          >
            Goal: 10 each · Right p − e ={' '}
            {trueRightCharge > 0 ? `+${trueRightCharge}` : trueRightCharge}
          </text>
          {supported && (
            <Tab
              x={240}
              y={170}
              text="Charge = protons (+) − electrons (−)"
              fill="#fef3d6"
              color="#1f2937"
              size={9}
              padding={3.5}
            />
          )}
          {solved && level.id === 'ten-shirt-derby-l8' && (
            <Tab
              x={240}
              y={188}
              text={
                setup.end === 'terrace'
                  ? 'Terrace scarf wave!'
                  : 'Tunnel stamp wave!'
              }
              fill="#6ee7a8"
              color="#0f3321"
              size={10}
              padding={4}
            />
          )}
        </g>
      )}

      {/* Element reference strip */}
      <rect
        x="12"
        y="224"
        width="456"
        height="28"
        rx="8"
        fill="#0b2417"
        stroke="#539e74"
        strokeWidth="1.4"
      />
      {ELEMENT_STRIP.map((el, i) => (
        <text
          key={el.sym}
          x={42 + i * 56}
          y="242"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="800"
          fill="#d1fae5"
        >
          {el.sym} = {el.z}
        </text>
      ))}
    </g>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const solved = outcome === 'solved';
  const solids: Solid[] = [
    ...table({
      width: 5.0,
      depth: 2.7,
      height: 0.82,
      top: '#1f6340',
      legs: '#123824',
    }),
    // Chalk pitch markings
    torus3([0, 0.86, 0], 1.4, 0.04, '#e8f5ee'),
    box3([0, 0.85, 0], [0.05, 0.02, 2.35], '#e8f5ee'),
    // Four corner floodlights
    ...[-2.25, 2.25].flatMap((fx) =>
      [-1.12, 1.12].flatMap((fz) => [
        stick([fx, 0.82, fz], [fx, 2.05, fz], 0.06, '#334155', { metal: true }),
        ball3([fx, 2.1, fz], 0.14, '#fef3c7', { glow: 0.8 }),
      ]),
    ),
  ];
  const isDraft = level.mode === 'draft';
  const pCount = isDraft
    ? Math.min(13, Number(setup.p))
    : sidesFor(level, setup).leftZ;
  if (isDraft) {
    const nCount = Math.min(10, Number(setup.n));
    for (let i = 0; i < pCount; i += 1) {
      solids.push(
        ball3(
          [-0.36 + (i % 4) * 0.24, 0.96, -0.32 + Math.floor(i / 4) * 0.24],
          0.16,
          '#ef4444',
          {
            rough: 0.32,
          },
        ),
      );
    }
    for (let i = 0; i < nCount; i += 1) {
      solids.push(
        ball3(
          [-0.24 + (i % 4) * 0.24, 1.09, -0.2 + Math.floor(i / 4) * 0.24],
          0.15,
          '#64748b',
          {
            rough: 0.55,
          },
        ),
      );
    }
  } else {
    for (let i = 0; i < pCount; i += 1) {
      solids.push(
        ball3(
          [-1.45 + (i % 4) * 0.24, 0.96, -0.45 + Math.floor(i / 4) * 0.24],
          0.17,
          '#ef4444',
          {
            rough: 0.32,
          },
        ),
      );
    }
  }
  const passCount = Number(setup.count ?? 0);
  for (let i = 0; i < passCount; i += 1) {
    solids.push(
      disc3([0, 1.06 + i * 0.14, (i - 1) * 0.26], 0.24, 0.08, '#38bdf8', {
        glow: 0.35,
      }),
    );
  }
  solids.push(
    stick([1.88, 0.85, -0.6], [1.88, 1.85, -0.6], 0.05, '#cbd5e1', {
      metal: true,
    }),
    box3(
      [2.08, 1.68, -0.6],
      [0.38, 0.26, 0.04],
      solved ? '#22c55e' : '#f59e0b',
    ),
  );
  return {
    solids,
    focus: [0, 1.1, 0],
    distance: 4.95,
    lighting: 'day',
    sky: '#cbe7d8',
    horizon: '#eef7f1',
    lamps: [
      { at: [-1.8, 2.3, 0.8], color: '#f2fff6', power: 1.6, reach: 7 },
      { at: [1.8, 2.3, 0.8], color: '#fef9e7', power: 1.6, reach: 7 },
    ],
  };
}
