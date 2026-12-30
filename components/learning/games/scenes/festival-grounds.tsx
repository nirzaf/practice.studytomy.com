import { clockLabel } from '@/lib/games/festival-grounds';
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

const GRASS = '#b7dd9a';
const FENCE = '#b9770e';

/** Felix the fox, festival keeper, with his tape measure. */
function Felix({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M18 26q30 6 26 34q-22 4 -34 -14z" fill="#e2603f" />
      <path d="M38 44q8 8 6 16q-12 2 -20 -6z" fill="#fff" />
      <ellipse cx="0" cy="22" rx="24" ry="30" fill="#e8843f" />
      <ellipse cx="0" cy="32" rx="14" ry="19" fill="#fff3e0" />
      <path d="M-22 -26l-6 -22 20 10zM22 -26l6 -22-20 10z" fill="#e8843f" />
      <path d="M-20 -30l-3 -12 11 6zM20 -30l3 -12-11 6z" fill="#7a3b1e" />
      <circle cx="0" cy="-14" r="23" fill="#e8843f" />
      <path d="M-23 -8q23 26 46 0q-4 22 -23 22t-23 -22z" fill="#fff3e0" />
      <circle cx="-9" cy="-16" r="3.5" fill={ink} />
      <circle cx="9" cy="-16" r="3.5" fill={ink} />
      <ellipse cx="0" cy="-2" rx="5" ry="4" fill={ink} />
      <path d="M-24 -30q24 -14 48 0l-4 8q-20 -10 -40 0z" fill="#2e7d32" />
      <circle
        cx="24"
        cy="34"
        r="11"
        fill="#f2b01e"
        stroke={ink}
        strokeWidth="2.5"
      />
      <circle cx="24" cy="34" r="4" fill="#fff" stroke={ink} strokeWidth="2" />
      <path d="M-12 50v10M12 50v10" stroke="#7a3b1e" strokeWidth="5" />
      <Label x={0} y={80} size={15}>
        Felix
      </Label>
    </g>
  );
}

function Bunting() {
  return (
    <g>
      <path
        d="M0 26q120 34 240 0t240 0"
        fill="none"
        stroke={ink}
        strokeWidth="2.5"
      />
      {list(12).map((i) => {
        const x = 14 + i * 40;
        const y = 34 + Math.sin((i / 11) * Math.PI * 2) * 7;
        return (
          <path
            key={i}
            d={`M${x} ${y}h22l-11 20z`}
            fill={['#c0397a', '#f2b01e', '#3a86c8', '#2e9e6b'][i % 4]}
          />
        );
      })}
    </g>
  );
}

/** A rectangular pen from above, with fence posts and side labels. */
function Pen({ length, width }: { length: number; width: number }) {
  const scale = 26;
  const w = length * scale;
  const h = width * scale;
  const x = 190 - w / 2;
  const y = 132 - h / 2;
  const posts: Array<[number, number]> = [];
  for (let i = 0; i <= length; i++) {
    posts.push([x + i * scale, y]);
    posts.push([x + i * scale, y + h]);
  }
  for (let i = 1; i < width; i++) {
    posts.push([x, y + i * scale]);
    posts.push([x + w, y + i * scale]);
  }
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill="#d9efc4"
        stroke={FENCE}
        strokeWidth="5"
      />
      {list(Math.max(1, Math.floor(length / 2))).map((i) => (
        <circle
          key={i}
          cx={x + 34 + i * 52}
          cy={y + h / 2}
          r="9"
          fill="#e88ca0"
          stroke={ink}
          strokeWidth="2"
        />
      ))}
      {posts.map(([px, py], i) => (
        <circle key={i} cx={px} cy={py} r="4.5" fill="#7a4a12" />
      ))}
      <Label x={x + w / 2} y={y - 12} size={17}>
        {`${length} m`}
      </Label>
      <Label x={x - 24} y={y + h / 2 + 6} size={17}>
        {`${width} m`}
      </Label>
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);
  const background = (
    <>
      <rect width="480" height="260" fill="#eaf6fb" />
      <rect y="196" width="480" height="64" fill={GRASS} />
      <Bunting />
      <Felix x={424} y={118} />
    </>
  );

  if (level.mode === 'clock') {
    const hour = clamp(Number(setup.hour) || 12, 1, 12);
    const minute = clamp(Number(setup.minute) || 0, 0, 55);
    const cx = 185;
    const cy = 138;
    const minuteAngle = (minute / 60) * Math.PI * 2 - Math.PI / 2;
    const hourAngle =
      (((hour % 12) + minute / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    return (
      <>
        {background}
        <circle
          cx={cx}
          cy={cy}
          r="82"
          fill="#fff8ec"
          stroke="#2e7d32"
          strokeWidth="7"
        />
        {list(12).map((i) => {
          const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
          return (
            <Label
              key={i}
              x={cx + Math.cos(angle) * 64}
              y={cy + Math.sin(angle) * 64 + 6}
              size={17}
            >
              {`${i === 0 ? 12 : i}`}
            </Label>
          );
        })}
        <line
          x1={cx}
          y1={cy}
          x2={cx + Math.cos(hourAngle) * 42}
          y2={cy + Math.sin(hourAngle) * 42}
          stroke={ink}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <line
          x1={cx}
          y1={cy}
          x2={cx + Math.cos(minuteAngle) * 62}
          y2={cy + Math.sin(minuteAngle) * 62}
          stroke="#c0392b"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy} r="7" fill={ink} />
        <Label x={cx} y={246} size={19}>
          {clockLabel(setup)}
        </Label>
        {tested && outcome === 'solved' && (
          <Label x={424} y={216} size={16} fill="#2e7d32">
            Right on time!
          </Label>
        )}
        <rect
          className="ls-game-touch"
          x="95"
          y="48"
          width="180"
          height="180"
          fill="transparent"
          onClick={() => onSet('minute', String(minute >= 55 ? 0 : minute + 5))}
        />
      </>
    );
  }

  if (level.mode === 'convert') {
    const big = clamp(Number(setup.big) || 0, 0, 9);
    const small = Number(setup.small) || 0;
    const unit = String(level.goal.bigUnit ?? '');
    return (
      <>
        {background}
        <Label x={195} y={64} size={18}>
          {`${big} ${unit} and ${small} ${level.goal.smallUnit}`}
        </Label>
        {unit === 'litres' ? (
          <g>
            <path
              d="M150 84h90l14 118H136z"
              fill="#eaf6fb"
              stroke={ink}
              strokeWidth="3"
            />
            <path d="M143 150h104l7 52H136z" fill="#f2b01e" opacity="0.9" />
            {list(4).map((i) => (
              <line
                key={i}
                x1="228"
                x2="248"
                y1={104 + i * 28}
                y2={104 + i * 28}
                stroke={ink}
                strokeWidth="3"
              />
            ))}
            <Label x={195} y={232} size={16}>
              Juice jug
            </Label>
          </g>
        ) : unit === 'kilograms' ? (
          <g>
            <path
              d="M140 110q55 -34 110 0l12 92H128z"
              fill="#e8dcc3"
              stroke="#b9770e"
              strokeWidth="3"
            />
            <path
              d="M168 92q27 -18 54 0"
              fill="none"
              stroke="#b9770e"
              strokeWidth="6"
            />
            <Label x={195} y={158} size={19}>
              Flour
            </Label>
            <rect
              x="118"
              y="202"
              width="154"
              height="14"
              rx="6"
              fill="#7a4a12"
            />
            <Label x={332} y={215} size={16}>
              On the scales
            </Label>
          </g>
        ) : (
          <g>
            <rect
              x="60"
              y="118"
              width="270"
              height="26"
              rx="8"
              fill="#c0397a"
              stroke={ink}
              strokeWidth="3"
            />
            {list(14).map((i) => (
              <line
                key={i}
                x1={74 + i * 19}
                x2={74 + i * 19}
                y1="118"
                y2={i % 5 === 0 ? 140 : 130}
                stroke="#fff"
                strokeWidth="2.5"
              />
            ))}
            <rect
              x="60"
              y="168"
              width="270"
              height="30"
              rx="5"
              fill="#f2e3c6"
              stroke={ink}
              strokeWidth="3"
            />
            {list(14).map((i) => (
              <g key={i}>
                <line
                  x1={74 + i * 19}
                  x2={74 + i * 19}
                  y1="168"
                  y2="184"
                  stroke={ink}
                  strokeWidth="2.5"
                />
                {i % 5 === 0 && (
                  <Label x={74 + i * 19} y={196} size={15}>
                    {`${i / 5}`}
                  </Label>
                )}
              </g>
            ))}
            <Label x={195} y={104} size={16}>
              Ribbon and ruler
            </Label>
          </g>
        )}
        <Label x={195} y={252} size={17}>
          {`Total: ${setup.total} ${level.goal.smallUnit}`}
        </Label>
        <rect
          className="ls-game-touch"
          x="55"
          y="75"
          width="285"
          height="150"
          fill="transparent"
          onClick={() => onSet('big', big >= 9 ? 0 : big + 1)}
        />
      </>
    );
  }

  if (level.mode === 'lshape') {
    const width = clamp(Number(setup.width) || 5, 5, 11);
    const height = clamp(Number(setup.height) || 5, 5, 11);
    const scale = 24;
    const w = width * scale;
    const h = height * scale;
    const x = 185 - w / 2;
    const y = 134 - h / 2;
    const notchW = w * 0.42;
    const notchH = h * 0.45;
    const points = [
      [x, y],
      [x + w - notchW, y],
      [x + w - notchW, y + notchH],
      [x + w, y + notchH],
      [x + w, y + h],
      [x, y + h],
    ]
      .map(([px, py]) => `${px},${py}`)
      .join(' ');
    return (
      <>
        {background}
        <polygon
          points={points}
          fill="#f6c453"
          stroke={FENCE}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <Label x={x + w / 2 - 20} y={y + h - 16} size={16}>
          Cake stall
        </Label>
        <Label x={x + w / 2} y={y - 12} size={17}>
          {`Whole width ${width} m`}
        </Label>
        <Label x={x - 8} y={y + h / 2} size={16} anchor="end">
          {`${height} m`}
        </Label>
        <Label x={195} y={248} size={17}>
          {`Perimeter: ${setup.perimeter} m`}
        </Label>
      </>
    );
  }

  // fence and design pens
  const length = clamp(Number(setup.length) || 3, 3, 10);
  const width = clamp(Number(setup.width) || 3, 3, 10);
  return (
    <>
      {background}
      <Pen length={length} width={width} />
      <Label x={190} y={248} size={17}>
        {`Perimeter: ${setup.perimeter} m of fence`}
      </Label>
      {tested && outcome === 'solved' && (
        <Label x={424} y={216} size={16} fill="#2e7d32">
          Fence fits!
        </Label>
      )}
      <rect
        className="ls-game-touch"
        x="45"
        y="45"
        width="300"
        height="185"
        fill="transparent"
        onClick={() => onSet('width', width >= 10 ? 3 : width + 1)}
      />
    </>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const { solids, box, disc, ball, cone, rod } = bench();
  // Festival field and bunting poles.
  box(0, 0.04, 0, 5.2, 0.08, 3.0, '#8fce6e');
  box(0, 0.1, 0, 4.9, 0.05, 2.7, '#b7dd9a');
  for (const x of [-2.3, 2.3]) {
    box(x, 0.95, -1.15, 0.1, 1.8, 0.1, '#7a4a12');
    ball(x, 1.92, -1.15, 0.18, 0.18, 0.18, '#f2b01e', { glow: 0.3 });
  }
  const flagColours = ['#c0397a', '#f2b01e', '#3a86c8', '#2e9e6b'];
  for (let i = 0; i < 11; i++) {
    const x = -2.1 + i * 0.42;
    const y = 1.78 - Math.sin((i / 10) * Math.PI) * 0.22;
    cone(x, y - 0.14, -1.15, 0.3, 0.34, 0.05, flagColours[i % 4], {
      turn: [0, 180],
    });
  }

  if (level.mode === 'clock') {
    // Clock tower with hands set from the setup.
    const hour = clamp(Number(setup.hour) || 12, 1, 12);
    const minute = clamp(Number(setup.minute) || 0, 0, 55);
    box(-0.4, 0.85, 0, 0.85, 1.55, 0.85, '#e8dcc3');
    cone(-0.4, 1.92, 0, 1.15, 0.62, 1.15, '#2e7d32', {
      sides: 4,
      turn: [45, 0],
    });
    disc(-0.4, 1.28, 0.45, 0.78, 0.09, 0.78, '#fff8ec', { turn: [90, 0] });
    const minuteAngle = (minute / 60) * Math.PI * 2;
    const hourAngle = (((hour % 12) + minute / 60) / 12) * Math.PI * 2;
    rod(
      -0.4,
      1.28,
      -0.4 + Math.sin(hourAngle) * 0.2,
      1.28 + Math.cos(hourAngle) * 0.2,
      0.52,
      0.055,
      '#172b3a',
    );
    rod(
      -0.4,
      1.28,
      -0.4 + Math.sin(minuteAngle) * 0.31,
      1.28 + Math.cos(minuteAngle) * 0.31,
      0.53,
      0.04,
      '#c0392b',
    );
    ball(-0.4, 1.28, 0.54, 0.09, 0.09, 0.09, '#172b3a');
    box(-0.4, 0.42, 0.44, 0.34, 0.55, 0.06, '#7a4a12');
    // Market stalls either side.
    for (const x of [-1.75, 1.15]) {
      box(x, 0.45, 0.15, 1.05, 0.65, 0.8, '#c9a86a');
      box(x, 0.98, 0.15, 1.2, 0.1, 0.95, x < 0 ? '#c0397a' : '#3a86c8', {
        turn: [0, 0, 6],
      });
      for (let i = 0; i < 4; i++)
        ball(x - 0.36 + i * 0.24, 0.86, 0.42, 0.17, 0.17, 0.17, flagColours[i]);
    }
  } else if (level.mode === 'convert') {
    const unit = String(level.goal.bigUnit ?? '');
    const big = clamp(Number(setup.big) || 0, 0, 9);
    if (unit === 'litres') {
      disc(-0.5, 0.72, 0, 0.95, 1.2, 0.95, '#dff2fa', {
        clear: 0.6,
        rough: 0.15,
        taper: 0.82,
      });
      disc(-0.5, 0.48, 0, 0.86, 0.72, 0.86, '#f2b01e', {
        glow: outcome === 'solved' ? 0.3 : 0.08,
      });
      for (let i = 0; i < 4; i++)
        box(0.02, 0.42 + i * 0.26, 0.3, 0.18, 0.035, 0.035, '#172b3a');
    } else if (unit === 'kilograms') {
      box(-0.5, 0.24, 0, 1.5, 0.14, 0.9, '#7a4a12');
      disc(-0.5, 0.78, 0, 0.95, 0.95, 0.8, '#e8dcc3', { taper: 0.72 });
      disc(-0.5, 1.3, 0, 0.5, 0.14, 0.42, '#b9770e');
      ball(0.55, 0.55, 0.35, 0.3, 0.3, 0.3, '#5b8e7d', { metal: true });
    } else {
      // Ribbon roll and a long ruler.
      disc(-1.35, 0.62, 0, 0.85, 0.5, 0.85, '#c0397a', { turn: [90, 0] });
      disc(-1.35, 0.62, 0.28, 0.34, 0.06, 0.34, '#f2e3c6', { turn: [90, 0] });
      box(0.35, 0.3, 0.35, 2.6, 0.09, 0.42, '#f2e3c6');
      for (let i = 0; i <= 12; i++)
        box(
          -0.85 + i * 0.2,
          0.36,
          0.35,
          0.03,
          0.03,
          i % 5 === 0 ? 0.34 : 0.2,
          '#172b3a',
        );
      box(0.35, 0.52, -0.25, 2.6, 0.07, 0.3, '#c0397a');
    }
    // One crate per whole big unit.
    for (let i = 0; i < big; i++)
      box(
        1.15 + (i % 3) * 0.44,
        0.34 + Math.floor(i / 3) * 0.44,
        -0.55,
        0.4,
        0.4,
        0.4,
        flagColours[i % 4],
      );
  } else {
    // Fenced pen (or L-shaped stall) from above, posts round the edge.
    const isL = level.mode === 'lshape';
    const length = isL
      ? clamp(Number(setup.width) || 5, 5, 11)
      : clamp(Number(setup.length) || 3, 3, 10);
    const width = isL
      ? clamp(Number(setup.height) || 5, 5, 11)
      : clamp(Number(setup.width) || 3, 3, 10);
    const scale = 0.3;
    const w = length * scale;
    const d = width * scale;
    const x0 = -0.45 - w / 2;
    const z0 = -d / 2;
    if (isL) {
      box(x0 + w / 2, 0.32, z0 + d * 0.72, w, 0.42, d * 0.56, '#f6c453');
      box(
        x0 + w * 0.29,
        0.32,
        z0 + d * 0.22,
        w * 0.58,
        0.42,
        d * 0.44,
        '#f6c453',
      );
      cone(
        x0 + w * 0.29,
        0.85,
        z0 + d * 0.22,
        w * 0.5,
        0.5,
        d * 0.4,
        '#c0397a',
        { sides: 4, turn: [45, 0] },
      );
    } else {
      box(x0 + w / 2, 0.16, 0, w, 0.07, d, '#d9efc4');
      for (let i = 0; i < 6; i++)
        ball(
          x0 + 0.3 + (i % 3) * (w / 3),
          0.3,
          -d / 4 + Math.floor(i / 3) * (d / 2),
          0.17,
          0.2,
          0.17,
          flagColours[i % 4],
        );
    }
    const post = (x: number, z: number) =>
      box(x, 0.42, z, 0.07, 0.62, 0.07, '#7a4a12');
    for (let i = 0; i <= length; i++) {
      post(x0 + i * scale, z0);
      post(x0 + i * scale, z0 + d);
    }
    for (let i = 1; i < width; i++) {
      post(x0, z0 + i * scale);
      post(x0 + w, z0 + i * scale);
    }
    // Fence rails.
    box(x0 + w / 2, 0.58, z0, w, 0.06, 0.05, '#b9770e');
    box(x0 + w / 2, 0.58, z0 + d, w, 0.06, 0.05, '#b9770e');
    box(x0, 0.58, 0, 0.05, 0.06, d, '#b9770e');
    box(x0 + w, 0.58, 0, 0.05, 0.06, d, '#b9770e');
  }

  // Felix watching from the side: body, head, ears, tail.
  ball(1.95, 0.62, 0.55, 0.52, 0.72, 0.46, '#e8843f');
  ball(1.95, 1.22, 0.55, 0.52, 0.52, 0.48, '#e8843f');
  cone(1.78, 1.56, 0.55, 0.2, 0.34, 0.2, '#e8843f');
  cone(2.12, 1.56, 0.55, 0.2, 0.34, 0.2, '#e8843f');
  ball(1.95, 1.12, 0.8, 0.3, 0.24, 0.14, '#fff3e0');
  ball(2.32, 0.5, 0.35, 0.34, 0.62, 0.3, '#e2603f', { turn: [0, 0, -28] });
  disc(1.62, 0.72, 0.82, 0.24, 0.08, 0.24, '#f2b01e', { turn: [90, 0] });
  return {
    solids,
    focus: [0, 0.8, 0],
    distance: 5.6,
    sky: '#eaf6fb',
    horizon: '#d9efc4',
    lighting: 'day',
  };
}
