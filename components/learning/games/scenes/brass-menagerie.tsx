import { intervalsToMetres, momentNm } from '@/lib/games/brass-menagerie';
import type { Model3D, Solid } from '@/lib/three-d/model';
import type { ModelProps, SceneProps } from '../scene-kit';
import { Shadow, Tab, ball3, box3, useSvgId } from './grade7-kit';
import { stick } from './grade7-props';

const torus3 = (
  at: readonly [number, number, number],
  d: number,
  tube: number,
  color: string,
  extra: Partial<Solid> = {},
): Solid => ({ shape: 'torus', at, size: [d, tube, d], color, ...extra });

function AnimalBadge({
  creature,
  x,
  y,
  weight,
}: {
  creature: string;
  x: number;
  y: number;
  weight: number;
}) {
  const isDefault = ![
    'elephant',
    'hornbill',
    'civet',
    'duck',
    'buffalo',
  ].includes(creature);
  return (
    <g transform={`translate(${x} ${y})`}>
      {isDefault && (
        <Shadow dy={2.5} opacity={0.18}>
          <circle r="17" />
        </Shadow>
      )}
      {creature === 'elephant' && (
        <path
          d="M-16 -12 C-24 -2 -20 18 -4 18 C10 18 18 6 14 -12 Z"
          fill="#c9a875"
          stroke="#5b3e12"
          strokeWidth="1.8"
        />
      )}
      {creature === 'hornbill' && (
        <path
          d="M-16 -6 L18 -12 Q6 2 -14 10 Z"
          fill="#d99f4c"
          stroke="#5b3e12"
          strokeWidth="1.8"
        />
      )}
      {creature === 'civet' && (
        <g>
          <path
            d="M0 -18 C16 -18 20 -2 12 10 C4 20 -16 18 -16 0 C-16 -12 -6 -16 4 -12"
            fill="#e5bf78"
            stroke="#5b3e12"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M-2 -14 C10 -14 13 -2 7 7"
            fill="none"
            stroke="#8a5e1e"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.65"
          />
        </g>
      )}
      {creature === 'duck' && (
        <ellipse
          cx="0"
          cy="2"
          rx="18"
          ry="12"
          fill="#e5b35d"
          stroke="#5b3e12"
          strokeWidth="1.8"
        />
      )}
      {creature === 'buffalo' && (
        <path
          d="M-20 -10 Q0 20 20 -10 Q10 -4 0 4 Q-10 -4 -20 -10 Z"
          fill="#b88d48"
          stroke="#472d0b"
          strokeWidth="1.8"
        />
      )}
      {isDefault && (
        <circle r="17" fill="#d4a353" stroke="#5b3e12" strokeWidth="1.8" />
      )}
      <text
        y="4"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="800"
        fill="#291a06"
      >
        {weight} N
      </text>
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet, supported }: SceneProps) {
  const id = useSvgId('bm');
  const solved = outcome === 'solved';
  const failed = outcome === 'try-again';
  const unit = 28; // 0.25 m per space
  const creature = String(level.goal.creature ?? 'brass');

  return (
    <g>
      <defs>
        <pattern
          id={`${id}-grid`}
          width="28"
          height="28"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 28 0 L 0 0 0 28"
            fill="none"
            stroke="#c8d2cc"
            strokeWidth="0.8"
          />
        </pattern>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e6ece8" />
          <stop offset="100%" stopColor="#f6f7f2" />
        </linearGradient>
      </defs>

      {/* Sunlit museum rooftop loft */}
      <rect x="0" y="0" width="480" height="260" fill={`url(#${id}-sky)`} />
      <rect x="0" y="0" width="480" height="260" fill={`url(#${id}-grid)`} />
      {/* Skylight beam */}
      <path d="M310 0 h120 l-90 260 h-120z" fill="#ffffff" opacity="0.28" />
      {/* Riveted overhead steel gantry */}
      <rect x="0" y="0" width="480" height="14" fill="#334155" />
      <Tab
        x={68}
        y={28}
        text="1 space = 0.25 m"
        fill="#334155"
        color="#fff"
        size={9.5}
        padding={4}
      />

      {level.mode === 'spring' &&
        (() => {
          const px = 240;
          const py = 86;
          const side = level.goal.side === 'left' ? -1 : 1;
          const w = Number(level.goal.weight);
          const trueG = Number(level.goal.gauge);
          const drop = Number(level.goal.drop ?? 0);
          const bent = Number(level.goal.bent ?? 0) === 1;
          const gauge = Number(setup.gauge);
          const loadX = px + side * trueG * unit;
          const loadY = py + 54 + drop * 11;
          const net =
            Number(setup.torque) * (setup.dir === 'cw' ? 1 : -1) +
            (side === 1 ? (w * trueG) / 4 : -(w * trueG) / 4);
          const tilt = solved ? 0 : net > 0 ? 5.5 : net < 0 ? -5.5 : 0;

          return (
            <g>
              <line
                x1={px}
                y1="14"
                x2={px}
                y2={py}
                stroke="#475569"
                strokeWidth="3.5"
              />
              {/* Pivoting arm */}
              <g transform={`translate(${px} ${py}) rotate(${tilt})`}>
                {bent ? (
                  /* Crooked heron neck: 2 right, 2 up, 3 right */
                  <path
                    d={`M 0 0 L ${2 * unit} 0 L ${2 * unit} ${-2 * 18} L ${5 * unit} ${-2 * 18}`}
                    fill="none"
                    stroke="#9b6f2a"
                    strokeWidth="7"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                ) : (
                  <line
                    x1="0"
                    y1="0"
                    x2={side * trueG * unit}
                    y2="0"
                    stroke="#9b6f2a"
                    strokeWidth="7.5"
                    strokeLinecap="round"
                  />
                )}
                {/* L3 5-space diagonal seam illustration */}
                {drop > 0 && (
                  <line
                    x1="0"
                    y1="0"
                    x2={side * trueG * unit}
                    y2={loadY - py}
                    stroke="#94a3b8"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                )}
                <line
                  x1={side * trueG * unit}
                  y1={bent ? -2 * 18 : 0}
                  x2={side * trueG * unit}
                  y2={loadY - py}
                  stroke="#334155"
                  strokeWidth="2"
                />
                <AnimalBadge
                  creature={creature}
                  x={side * trueG * unit}
                  y={loadY - py}
                  weight={w}
                />
              </g>

              {/* Vertical line of pull */}
              <line
                x1={loadX}
                y1={py - 32}
                x2={loadX}
                y2={loadY + 26}
                stroke="#475569"
                strokeWidth="1.2"
                strokeDasharray="3 4"
              />
              {/* Clickable perpendicular horizontal gauge */}
              <line
                x1={px}
                y1={py - 20}
                x2={px + side * gauge * unit}
                y2={py - 20}
                stroke={gauge === trueG ? '#1d6b3a' : '#b45309'}
                strokeWidth="4"
              />
              <text
                x={px + side * gauge * unit * 0.5}
                y={py - 29}
                textAnchor="middle"
                fontSize="10"
                fontWeight="800"
                fill={gauge === trueG ? '#1d6b3a' : '#92400e'}
              >
                Gauge: {gauge} ({intervalsToMetres(gauge)})
              </text>

              {/* Torsion spring coil pivot — click to flip CW/ACW */}
              <g
                className="ls-game-touch"
                onClick={() => onSet('dir', setup.dir === 'cw' ? 'acw' : 'cw')}
              >
                <circle
                  cx={px}
                  cy={py}
                  r="15"
                  fill="#fffaf0"
                  stroke="#5b3e12"
                  strokeWidth="3"
                />
                <path
                  d={
                    setup.dir === 'cw'
                      ? `M ${px - 9} ${py - 6} A 11 11 0 1 1 ${px + 9} ${py - 6}`
                      : `M ${px + 9} ${py - 6} A 11 11 0 1 0 ${px - 9} ${py - 6}`
                  }
                  fill="none"
                  stroke="#9b6f2a"
                  strokeWidth="2"
                />
                <text
                  x={px}
                  y={py + 4}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="800"
                  fill="#5b3e12"
                >
                  {setup.dir === 'cw' ? 'CW' : 'ACW'}
                </text>
              </g>

              {supported && (
                <Tab
                  x={392}
                  y={28}
                  text={`Moment = ${w} × ${intervalsToMetres(trueG)} = ${momentNm(w, trueG)} N m`}
                  fill="#fef3d6"
                  color="#5b3e12"
                  size={9}
                  padding={3.5}
                />
              )}

              <rect
                x="44"
                y="212"
                width="392"
                height="36"
                rx="10"
                fill="#fffdf8"
                stroke={solved ? '#1d6b3a' : failed ? '#c2410c' : '#9b6f2a'}
                strokeWidth="2"
              />
              <text
                x="240"
                y="234"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="700"
                fill="#2b2113"
              >
                Spring: {String(setup.torque)} N m{' '}
                {setup.dir === 'cw' ? 'clockwise' : 'anticlockwise'} · Load
                moment: {momentNm(w, trueG)} N m
              </text>
            </g>
          );
        })()}

      {level.mode === 'frame' &&
        (() => {
          const px = 240;
          const py = 104;
          const l = Number(setup.left);
          const r = Number(setup.right);
          const lw = Number(level.goal.lw);
          const rw = Number(level.goal.rw);
          const span = Number(level.goal.span);
          const tilt = solved
            ? 0
            : lw * l > rw * r
              ? -7
              : lw * l < rw * r
                ? 7
                : 0;

          return (
            <g>
              <line
                x1={px - (span / 2) * unit}
                y1={py - 40}
                x2={px + (span / 2) * unit}
                y2={py - 40}
                stroke="#475569"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <text
                x={px}
                y={py - 48}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="800"
                fill="#334155"
              >
                Required span: {span} spaces (currently {l + r})
              </text>
              <line
                x1={px}
                y1="14"
                x2={px}
                y2={py}
                stroke="#334155"
                strokeWidth="3.5"
              />
              <g transform={`translate(${px} ${py}) rotate(${tilt})`}>
                <line
                  x1={-l * unit}
                  y1="0"
                  x2={r * unit}
                  y2="0"
                  stroke="#9b6f2a"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                />
                <line
                  x1={-l * unit}
                  y1="0"
                  x2={-l * unit}
                  y2="48"
                  stroke="#334155"
                  strokeWidth="2"
                />
                <AnimalBadge
                  creature={creature}
                  x={-l * unit}
                  y={62}
                  weight={lw}
                />
                <line
                  x1={r * unit}
                  y1="0"
                  x2={r * unit}
                  y2="48"
                  stroke="#334155"
                  strokeWidth="2"
                />
                <AnimalBadge
                  creature={creature}
                  x={r * unit}
                  y={62}
                  weight={rw}
                />
              </g>
              <polygon
                points={`${px},${py - 10} ${px - 9},${py + 8} ${px + 9},${py + 8}`}
                fill="#475569"
              />

              <rect
                x="34"
                y="212"
                width="412"
                height="36"
                rx="10"
                fill="#fffdf8"
                stroke={solved ? '#1d6b3a' : failed ? '#c2410c' : '#9b6f2a'}
                strokeWidth="2"
              />
              <text
                x="240"
                y="234"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#2b2113"
              >
                Left: {lw} × {intervalsToMetres(l)} = {momentNm(lw, l)} N m ·
                Right: {rw} × {intervalsToMetres(r)} = {momentNm(rw, r)} N m
              </text>
            </g>
          );
        })()}

      {level.mode === 'branch' &&
        (() => {
          const px = 240;
          const uy = 62;
          const ll = Number(setup.ll);
          const lr = Number(setup.lr);
          const ur = Number(setup.ur);
          const llw = Number(level.goal.llw);
          const lrw = Number(level.goal.lrw);
          const ulw = Number(level.goal.ulw);
          const uld = Number(level.goal.uld);
          const branchW = llw + lrw;
          const lowerTilt =
            llw * ll === lrw * lr ? 0 : llw * ll > lrw * lr ? -7 : 7;
          const upperTilt =
            lowerTilt !== 0
              ? 0
              : ulw * uld === branchW * ur
                ? 0
                : ulw * uld > branchW * ur
                  ? -6
                  : 6;
          const uScale = 22;
          const lScale = 17;
          const hookX = px + ur * uScale;

          return (
            <g>
              <line
                x1={px}
                y1="14"
                x2={px}
                y2={uy}
                stroke="#334155"
                strokeWidth="3.5"
              />
              <g transform={`translate(${px} ${uy}) rotate(${upperTilt})`}>
                <line
                  x1={-uld * uScale}
                  y1="0"
                  x2={ur * uScale}
                  y2="0"
                  stroke="#7c5620"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                />
                <line
                  x1={-uld * uScale}
                  y1="0"
                  x2={-uld * uScale}
                  y2="38"
                  stroke="#334155"
                  strokeWidth="2"
                />
                <circle
                  cx={-uld * uScale}
                  cy="52"
                  r="18"
                  fill="#8b9a92"
                  stroke="#2f3b35"
                  strokeWidth="2"
                />
                <text
                  x={-uld * uScale}
                  y="56"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="800"
                  fill="#fff"
                >
                  {ulw} N
                </text>

                <line
                  x1={ur * uScale}
                  y1="0"
                  x2={ur * uScale}
                  y2="66"
                  stroke="#334155"
                  strokeWidth="2.5"
                />
                <g
                  transform={`translate(${ur * uScale} 66) rotate(${lowerTilt})`}
                >
                  <line
                    x1={-ll * lScale}
                    y1="0"
                    x2={lr * lScale}
                    y2="0"
                    stroke="#c9933b"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                  <line
                    x1={-ll * lScale}
                    y1="0"
                    x2={-ll * lScale}
                    y2="34"
                    stroke="#334155"
                    strokeWidth="1.8"
                  />
                  <AnimalBadge
                    creature="brass"
                    x={-ll * lScale}
                    y={46}
                    weight={llw}
                  />
                  <line
                    x1={lr * lScale}
                    y1="0"
                    x2={lr * lScale}
                    y2="34"
                    stroke="#334155"
                    strokeWidth="1.8"
                  />
                  <AnimalBadge
                    creature="brass"
                    x={lr * lScale}
                    y={46}
                    weight={lrw}
                  />
                </g>
              </g>
              <circle cx={px} cy={uy} r="6.5" fill="#334155" />
              <Tab
                x={hookX}
                y={uy - 18}
                text={`Branch = ${branchW} N`}
                fill="#334155"
                color="#fff"
                size={9}
                padding={3.5}
              />

              <rect
                x="20"
                y="212"
                width="440"
                height="36"
                rx="10"
                fill="#fffdf8"
                stroke={solved ? '#1d6b3a' : failed ? '#c2410c' : '#9b6f2a'}
                strokeWidth="2"
              />
              <text
                x="240"
                y="234"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#2b2113"
              >
                {solved && level.id === 'brass-menagerie-l8'
                  ? Number(setup.ll) === 2
                    ? 'Crab claws balanced! (Lower span 5 spaces · Upper hook 4 spaces)'
                    : 'Fruit bat wings balanced! (Lower span 10 spaces · Upper hook 4 spaces)'
                  : `Lower: ${momentNm(llw, ll)} vs ${momentNm(lrw, lr)} N m · Upper: ${momentNm(ulw, uld)} vs ${momentNm(branchW, ur)} N m`}
              </text>
            </g>
          );
        })()}
    </g>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const solved = outcome === 'solved';
  const solids: Solid[] = [
    // Loft gantry frame
    box3([0, 2.75, 0], [4.3, 0.16, 0.26], '#334155', { metal: true }),
    stick([-1.98, 0.05, 0], [-1.98, 2.75, 0], 0.14, '#475569', { metal: true }),
    stick([1.98, 0.05, 0], [1.98, 2.75, 0], 0.14, '#475569', { metal: true }),
    box3([0, 0.05, 0], [4.8, 0.1, 2.0], '#d8ddd8', { rough: 0.9 }),
    stick([0, 2.02, 0], [0, 2.7, 0], 0.05, '#334155', { metal: true }),
    box3([0, 2.0, 0], [2.7, 0.1, 0.12], solved ? '#2f855a' : '#c9933b', {
      metal: true,
    }),
  ];
  if (level.mode === 'spring') {
    const sx = level.goal.side === 'left' ? -1.05 : 1.05;
    solids.push(
      torus3([0, 2.0, 0.14], 0.48, 0.06, '#d4a353', {
        metal: true,
        turn: [0, 90, 0],
      }),
      stick([sx, 1.48, 0], [sx, 2.0, 0], 0.025, '#334155', { metal: true }),
      ball3([sx, 1.32, 0], 0.44, '#d4a353', { metal: true }),
    );
  } else if (level.mode === 'frame') {
    const lx = -Number(setup.left) * 0.24;
    const rx = Number(setup.right) * 0.24;
    solids.push(
      stick([lx, 1.46, 0], [lx, 2.0, 0], 0.025, '#334155', { metal: true }),
      ball3([lx, 1.32, 0], 0.4, '#c9933b', { metal: true }),
      stick([rx, 1.46, 0], [rx, 2.0, 0], 0.025, '#334155', { metal: true }),
      ball3([rx, 1.32, 0], 0.4, '#a87430', { metal: true }),
    );
  } else {
    const bx = Number(setup.ur) * 0.22;
    const llx = bx - Number(setup.ll) * 0.12;
    const lrx = bx + Number(setup.lr) * 0.12;
    solids.push(
      stick([-1.05, 1.58, 0], [-1.05, 2.0, 0], 0.025, '#334155', {
        metal: true,
      }),
      ball3([-1.05, 1.45, 0], 0.38, '#8b9a92', { metal: true }),
      stick([bx, 1.24, 0], [bx, 2.0, 0], 0.025, '#334155', { metal: true }),
      box3([bx, 1.2, 0], [1.55, 0.08, 0.1], '#d4a353', { metal: true }),
      stick([llx, 0.84, 0], [llx, 1.2, 0], 0.022, '#334155', { metal: true }),
      ball3([llx, 0.72, 0], 0.32, '#e5b35d', { metal: true }),
      stick([lrx, 0.84, 0], [lrx, 1.2, 0], 0.022, '#334155', { metal: true }),
      ball3([lrx, 0.72, 0], 0.3, '#c97e38', { metal: true }),
    );
  }
  return {
    solids,
    focus: [0, 1.5, 0],
    distance: 4.95,
    lighting: 'studio',
    sky: '#edf1ed',
    horizon: '#d8e0d8',
    lamps: [
      { at: [1.4, 2.8, 1.5], color: '#fff7e6', power: 2.1, reach: 7 },
      { at: [-1.4, 2.2, 1.1], color: '#e6f2ff', power: 1.1, reach: 6 },
    ],
  };
}
