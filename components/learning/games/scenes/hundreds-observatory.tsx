import { builtTotal } from '@/lib/games/hundreds-observatory';
import {
  Label,
  ink,
  list,
  wasTested,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';
import { bench, clamp } from './physics-kit';

const night = '#1d2a52';
const gold = '#f2c14e';
const teal = '#2f8f83';
const coral = '#e2574c';

function Owl({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="6" rx="20" ry="24" fill="#7a5c3e" />
      <circle cx="-8" cy="-8" r="9" fill="#fff" />
      <circle cx="8" cy="-8" r="9" fill="#fff" />
      <circle cx="-8" cy="-8" r="4" fill={ink} />
      <circle cx="8" cy="-8" r="4" fill={ink} />
      <path d="M-4 0h8l-4 6z" fill={gold} />
      <path d="M-18 16q18 10 36 0l-4 10q-14 6-28 0z" fill={teal} />
      <Label x={0} y={46} size={15} fill="#fff">
        Aster
      </Label>
    </g>
  );
}

function Sky() {
  return (
    <>
      <rect width="480" height="260" fill={night} />
      {list(28).map((i) => (
        <circle
          key={i}
          cx={18 + ((i * 67) % 444)}
          cy={14 + ((i * 37) % 90)}
          r={i % 5 === 0 ? 3 : 2}
          fill="#ffe9a8"
        />
      ))}
      <circle cx="438" cy="34" r="18" fill="#f7e8b0" />
      <rect y="224" width="480" height="36" fill="#2e4a3a" />
    </>
  );
}

function BuildColumns({
  hundreds,
  tens,
  ones,
  y = 64,
}: {
  hundreds: number;
  tens: number;
  ones: number;
  y?: number;
}) {
  return (
    <g>
      <Label x={86} y={y - 14} size={16} fill="#fff">
        {`Hundreds: ${hundreds}`}
      </Label>
      {list(clamp(hundreds, 0, 9)).map((i) => (
        <g
          key={i}
          transform={`translate(${34 + (i % 3) * 36} ${y + Math.floor(i / 3) * 36})`}
        >
          <rect
            width="32"
            height="32"
            rx="3"
            fill={teal}
            stroke="#fff"
            strokeWidth="2"
          />
          <path
            d="M0 11h32M0 22h32M11 0v32M22 0v32"
            stroke="#bfe6df"
            strokeWidth="1.5"
          />
        </g>
      ))}
      <Label x={228} y={y - 14} size={16} fill="#fff">
        {`Tens: ${tens}`}
      </Label>
      {list(clamp(tens, 0, 19)).map((i) => (
        <rect
          key={i}
          x={186 + (i % 10) * 10}
          y={y + Math.floor(i / 10) * 54}
          width="7"
          height="46"
          rx="2"
          fill={gold}
          stroke="#8a6210"
          strokeWidth="1.5"
        />
      ))}
      <Label x={378} y={y - 14} size={16} fill="#fff">
        {`Ones: ${ones}`}
      </Label>
      {list(clamp(ones, 0, 19)).map((i) => (
        <rect
          key={i}
          x={330 + (i % 5) * 20}
          y={y + Math.floor(i / 5) * 20}
          width="16"
          height="16"
          rx="3"
          fill={coral}
          stroke="#fff"
          strokeWidth="1.5"
        />
      ))}
    </g>
  );
}

function Cluster({
  x,
  number,
  chosen,
  onClick,
}: {
  x: number;
  number: number;
  chosen: boolean;
  onClick?: () => void;
}) {
  return (
    <g>
      <circle
        cx={x}
        cy="86"
        r="52"
        fill={chosen ? '#8a5a12' : '#33477d'}
        stroke={gold}
        strokeWidth="3"
      />
      {list(9).map((i) => (
        <circle
          key={i}
          cx={x - 30 + (i % 3) * 30}
          cy={56 + Math.floor(i / 3) * 26}
          r="5"
          fill="#ffe9a8"
        />
      ))}
      <rect
        x={x - 48}
        y="118"
        width="96"
        height="40"
        rx="8"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
      <Label x={x} y={147} size={26}>
        {String(number)}
      </Label>
      {chosen && (
        <Label x={x} y={180} size={16} fill={gold}>
          Your pick
        </Label>
      )}
      {onClick && (
        <rect
          className="ls-game-touch"
          x={x - 58}
          y="28"
          width="116"
          height="140"
          fill="transparent"
          onClick={onClick}
        />
      )}
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);
  const g = level.goal;
  if (level.mode === 'compare') {
    return (
      <>
        <Sky />
        <Cluster
          x={125}
          number={Number(g.left)}
          chosen={setup.bigger === 'left'}
          onClick={() => onSet('bigger', 'left')}
        />
        <Cluster
          x={355}
          number={Number(g.right)}
          chosen={setup.bigger === 'right'}
          onClick={() => onSet('bigger', 'right')}
        />
        <Label x={240} y={30} size={17} fill="#fff">
          {`Built: ${setup.hundreds} hundreds, ${setup.tens} tens, ${setup.ones} ones`}
        </Label>
        <Owl x={240} y={206} />
      </>
    );
  }
  if (level.mode === 'order') {
    return (
      <>
        <Sky />
        {[g.a, g.b, g.c].map((n, i) => (
          <Cluster key={i} x={95 + i * 145} number={Number(n)} chosen={false} />
        ))}
        <Label x={240} y={206} size={17} fill="#fff">
          {`Order: ${String(setup.order).replaceAll('-', ' → ')}`}
        </Label>
        <Label x={240} y={234} size={16} fill={gold}>
          {`Middle built: ${setup.hundreds} hundreds, ${setup.tens} tens, ${setup.ones} ones`}
        </Label>
      </>
    );
  }
  if (level.mode === 'jump') {
    const lo = Number(g.lo);
    const hi = Number(g.hi);
    const px = (v: number) => 40 + ((clamp(v, lo, hi) - lo) / (hi - lo)) * 400;
    const pos = Number(setup.position);
    const flag = Number(setup.flag);
    const tickStep = hi - lo > 100 ? 20 : 10;
    const ticks: number[] = [];
    for (let v = Math.ceil(lo / tickStep) * tickStep; v <= hi; v += tickStep)
      ticks.push(v);
    return (
      <>
        <Sky />
        <path
          d="M70 120L150 60l14 10-70 62z"
          fill="#5b7180"
          stroke={ink}
          strokeWidth="3"
        />
        <circle
          cx="158"
          cy="64"
          r="14"
          fill={teal}
          stroke={ink}
          strokeWidth="3"
        />
        <rect
          x="24"
          y="150"
          width="432"
          height="14"
          fill="#a9743f"
          stroke="#6b4423"
          strokeWidth="3"
        />
        {ticks.map((v) => (
          <g key={v}>
            <path d={`M${px(v)} 150v-14`} stroke="#fff" strokeWidth="3" />
            <Label x={px(v)} y={186} size={15} fill="#fff">
              {String(v)}
            </Label>
          </g>
        ))}
        <g transform={`translate(${px(flag)} 150)`}>
          <path d="M0 0V-56" stroke={coral} strokeWidth="4" />
          <path d="M0-56l32 11-32 11z" fill={coral} />
          <Label x={0} y={-66} size={15} fill="#fff">
            {`Flag ${flag}`}
          </Label>
        </g>
        <g transform={`translate(${px(pos)} 126)`}>
          <path
            d="M0-18l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z"
            fill={gold}
            stroke="#8a6210"
            strokeWidth="2"
          />
          <Label x={0} y={34} size={16} fill="#fff">
            {String(pos)}
          </Label>
        </g>
        <Owl x={66} y={210} />
        <Label x={290} y={238} size={16} fill="#fff">
          {tested
            ? `Star at ${pos}, flag at ${flag}`
            : `Start ${g.from} on the star line`}
        </Label>
      </>
    );
  }
  const total = builtTotal(setup);
  return (
    <>
      <Sky />
      <path
        d="M150 224a90 70 0 0 1 180 0z"
        fill="#33477d"
        stroke={gold}
        strokeWidth="3"
        opacity="0.55"
      />
      <BuildColumns
        hundreds={Number(setup.hundreds ?? 0)}
        tens={Number(setup.tens ?? 0)}
        ones={Number(setup.ones ?? 0)}
      />
      <rect
        x="148"
        y="196"
        width="184"
        height="42"
        rx="8"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
      <Label x={240} y={224} size={18}>
        {level.mode === 'design-split'
          ? tested
            ? `You built ${total}`
            : 'Design 430 to 460'
          : tested
            ? `You built ${total}`
            : `Target ${g.target}`}
      </Label>
      <Owl x={62} y={206} />
    </>
  );
}

export function model({ level, setup }: ModelProps) {
  const { solids, box, ball, disc, cone } = bench();
  const g = level.goal;
  let hundreds = Number(setup.hundreds ?? 0);
  let tens = Number(setup.tens ?? 0);
  let ones = Number(setup.ones ?? 0);
  if (level.mode === 'jump') {
    const pos = clamp(Number(setup.position ?? 0), 0, 1000);
    hundreds = Math.floor(pos / 100);
    tens = Math.floor(pos / 10) % 10;
    ones = pos % 10;
  }
  hundreds = clamp(Math.round(hundreds) || 0, 0, 9);
  tens = clamp(Math.round(tens) || 0, 0, 19);
  ones = clamp(Math.round(ones) || 0, 0, 19);
  // Observatory: round base, dome and telescope.
  disc(0, 0.25, -0.55, 2.6, 0.5, 2.6, '#33477d');
  disc(0, 0.85, -0.55, 2.2, 0.75, 2.2, '#46589b', { taper: 0.25 });
  cone(0, 1.55, -0.55, 1.1, 0.7, 1.1, '#f2c14e', { glow: 0.15 });
  disc(0.75, 1.35, -0.2, 0.34, 1.5, 0.34, '#5b7180', {
    turn: [0, 0, 55],
    metal: true,
  });
  box(0, 0.05, 0.55, 4.6, 0.1, 1.7, '#2e4a3a');
  // Hundred-flats stacked on the left.
  for (let i = 0; i < hundreds; i++)
    box(
      -1.75 + (i % 3) * 0.42,
      0.28 + Math.floor(i / 3) * 0.42,
      0.55,
      0.38,
      0.38,
      0.08,
      '#2f8f83',
    );
  // Ten-rods standing in the middle.
  for (let i = 0; i < tens; i++)
    box(
      -0.45 + (i % 10) * 0.11,
      0.42 + Math.floor(i / 10) * 0.05,
      0.75 - Math.floor(i / 10) * 0.35,
      0.07,
      0.62,
      0.07,
      '#f2c14e',
    );
  // One-cubes as small glowing stars on the right.
  for (let i = 0; i < ones; i++)
    ball(
      0.95 + (i % 5) * 0.24,
      0.28 + Math.floor(i / 5) * 0.24,
      0.55,
      0.17,
      0.17,
      0.17,
      '#e2574c',
      {
        glow: 0.25,
      },
    );
  if (level.mode === 'jump') {
    const flag = clamp(Number(setup.flag ?? 0), 0, 1000);
    box(-1.9 + (flag / 1000) * 3.8, 0.75, 1.15, 0.05, 1.3, 0.05, '#e2574c');
    cone(-1.72 + (flag / 1000) * 3.8, 1.25, 1.15, 0.4, 0.3, 0.05, '#e2574c', {
      turn: [0, 0, -90],
    });
  }
  if (level.mode === 'compare' || level.mode === 'order') {
    const nums =
      level.mode === 'compare'
        ? [Number(g.left), Number(g.right)]
        : [Number(g.a), Number(g.b), Number(g.c)];
    nums.forEach((n, k) => {
      const h = clamp(Math.floor((n || 0) / 100), 0, 9);
      for (let i = 0; i < h; i++)
        ball(
          -1.6 + k * 1.6 + (i % 3) * 0.22,
          1.9 + Math.floor(i / 3) * 0.22,
          -0.9,
          0.15,
          0.15,
          0.15,
          '#ffe9a8',
          {
            glow: 0.4,
          },
        );
    });
  }
  return {
    solids,
    lighting: 'day' as const,
    sky: '#a8c8ec',
    horizon: '#f2d8a0',
    distance: 6.2,
    focus: [0, 0.7, 0] as const,
  };
}
