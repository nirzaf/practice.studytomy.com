import { LIMBS, SLOTS, limbPosition } from '@/lib/games/bone-workshop';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type SceneProps,
} from '../scene-kit';

const bone = { fill: '#fbf6e9', stroke: '#8b7a5c', strokeWidth: 3 } as const;

function Bone({ length }: { length: number }) {
  return (
    <path
      d={`M-8 0a9 9 0 0 1 0-14 9 9 0 0 1 16 0 9 9 0 0 1 0 14V${length}a9 9 0 0 1 0 14 9 9 0 0 1-16 0 9 9 0 0 1 0-14z`}
      {...bone}
    />
  );
}

function Limb({ level, setup, outcome }: SceneProps) {
  const limb = String(level.goal.limb);
  const arm = limb === 'elbow';
  // Before a test, the limb rests in the position it needs to leave.
  const rest = level.goal.aim === 'bend' ? 0 : 1;
  const position = wasTested(outcome) ? limbPosition(limb, setup) : rest;
  const bent = position === null ? rest : position;
  const angle = bent === 0 ? 0 : arm ? -115 : 95;
  const muscle = (side: 1 | -1, state: unknown) => {
    const pulls = state === 'contract';
    return (
      <g>
        <path
          d={`M${240 + side * 9} 46Q${240 + side * 34} 88 ${240 + side * 9} 142`}
          fill="none"
          stroke="#c98b84"
          strokeWidth="4"
        />
        <ellipse
          cx={240 + side * 24}
          cy="90"
          rx={pulls ? 17 : 9}
          ry={pulls ? 25 : 38}
          fill={pulls ? '#c23b32' : '#e6a59e'}
          stroke="#7c211b"
          strokeWidth="2"
        />
      </g>
    );
  };
  return (
    <>
      <rect width="480" height="260" fill="#eaf2f6" />
      <rect x="196" y="6" width="88" height="22" rx="8" fill="#8fa3b0" />
      <g transform="translate(240 36)">
        <Bone length={92} />
      </g>
      {muscle(1, setup.front)}
      {muscle(-1, setup.back)}
      <g transform="translate(240 150)">
        <g
          className="ls-game-ease"
          style={{ transform: `rotate(${angle}deg)` }}
        >
          <Bone length={70} />
          {arm ? (
            <circle cy="92" r="13" fill="#8fa3b0" />
          ) : (
            <path d="M-12 82h44q6 12-4 16h-40z" fill="#8fa3b0" />
          )}
        </g>
        {setup.joint === 'hinge' && (
          <circle r="12" cy="-3" fill="#f2b01e" stroke={ink} strokeWidth="3" />
        )}
        {setup.joint === 'ball' && (
          <>
            <circle
              r="13"
              cy="-3"
              fill="#6bb3d8"
              stroke={ink}
              strokeWidth="3"
            />
            <path
              d="M-18-12a20 20 0 0 1 36 0"
              fill="none"
              stroke={ink}
              strokeWidth="4"
            />
          </>
        )}
        {setup.joint === 'fixed' && (
          <rect
            x="-15"
            y="-13"
            width="30"
            height="20"
            rx="3"
            fill="#65717b"
            stroke={ink}
            strokeWidth="3"
          />
        )}
      </g>
      <Lines x={384} y={70} text={LIMBS[limb].front} width={17} />
      <Label x={384} y={114} size={16} fill="#8f1d16">
        {setup.front === 'contract' ? 'contracts' : 'relaxes'}
      </Label>
      <Lines x={92} y={70} text={LIMBS[limb].back} width={17} />
      <Label x={92} y={114} size={16} fill="#8f1d16">
        {setup.back === 'contract' ? 'contracts' : 'relaxes'}
      </Label>
      <Label
        x={12}
        y={246}
        size={15}
        anchor="start"
      >{`Goal: ${level.goal.aim} the ${limb}`}</Label>
    </>
  );
}

const partSpot: Readonly<Record<string, readonly [number, number]>> = {
  skull: [120, 48],
  ribs: [120, 122],
  spine: [120, 186],
  marrow: [97, 221],
  joints: [132, 198],
};

function Body({ used }: { used: readonly string[] }) {
  const on = (part: string) => (used.includes(part) ? '#ffd97a' : '#fbf6e9');
  return (
    <g>
      <rect x="20" y="10" width="200" height="240" rx="14" fill="#dbe7ee" />
      <path d="M120 72V196" stroke={on('spine')} strokeWidth="13" />
      <path
        d="M120 72V196"
        stroke="#8b7a5c"
        strokeWidth="13"
        strokeDasharray="2 7"
      />
      <path
        d="M92 28a28 26 0 0 1 56 0q0 14-10 20v12h-36V48q-10-6-10-20z"
        transform="translate(0 6)"
        fill={on('skull')}
        stroke="#8b7a5c"
        strokeWidth="3"
      />
      <circle cx="110" cy="36" r="5" fill={ink} />
      <circle cx="130" cy="36" r="5" fill={ink} />
      {list(4).map((i) => (
        <path
          key={i}
          d={`M120 ${94 + i * 14}q-40-10-36 14M120 ${94 + i * 14}q40-10 36 14`}
          fill="none"
          stroke={used.includes('ribs') ? '#d99a16' : '#8b7a5c'}
          strokeWidth="6"
          strokeLinecap="round"
        />
      ))}
      <path
        d="M110 196L84 246M130 196L156 246"
        stroke="#8b7a5c"
        strokeWidth="15"
        strokeLinecap="round"
      />
      <path
        d="M110 196L84 246"
        stroke={used.includes('marrow') ? '#c23b32' : '#fbf6e9'}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M130 196L156 246"
        stroke="#fbf6e9"
        strokeWidth="9"
        strokeLinecap="round"
      />
      {[
        [108, 198],
        [132, 198],
        [84, 92],
        [156, 92],
      ].map(([x, y]) => (
        <circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r="8"
          fill={on('joints')}
          stroke="#8b7a5c"
          strokeWidth="3"
        />
      ))}
    </g>
  );
}

function Food({ id, x, label }: { id: string; x: number; label: string }) {
  const colour = {
    yoghurt: '#fff',
    cheese: '#f4c542',
    fortified: '#efe3c8',
    squash: '#f08a3c',
    jelly: '#d9486b',
    water: '#9fd3ec',
    beans: '#b5542f',
    egg: '#fff',
    lentils: '#c9803a',
    cucumber: '#8fc06a',
    melon: '#f29b8a',
    lettuce: '#7dbb58',
  }[id];
  const drink = ['squash', 'water', 'fortified', 'yoghurt'].includes(id);
  return (
    <g transform={`translate(${x} 128)`}>
      <ellipse
        cy="26"
        rx="58"
        ry="20"
        fill="#fff"
        stroke="#8fa3b0"
        strokeWidth="3"
      />
      {drink ? (
        <>
          <path
            d="M-20-34H20L14 26H-14z"
            fill="#f3f8fb"
            stroke="#5d7687"
            strokeWidth="3"
          />
          <path d="M-18-16H18L13 23H-13z" fill={colour} />
        </>
      ) : id === 'cheese' ? (
        <path
          d="M-34 20L30-14V20z"
          fill={colour}
          stroke="#a67c00"
          strokeWidth="3"
        />
      ) : id === 'egg' ? (
        <>
          <ellipse
            cy="14"
            rx="32"
            ry="16"
            fill="#fff"
            stroke="#b8c6d0"
            strokeWidth="2"
          />
          <circle cy="11" r="10" fill="#f4b41a" />
        </>
      ) : (
        list(9).map((i) => (
          <ellipse
            key={i}
            cx={-26 + (i % 5) * 13}
            cy={i < 5 ? 22 : 10}
            rx="9"
            ry="7"
            fill={colour}
            stroke={ink}
            strokeWidth="1"
          />
        ))
      )}
      <Label x={0} y={74} size={15}>
        {label}
      </Label>
    </g>
  );
}

function Child({ activity }: { activity: string }) {
  const up = ['skipping', 'dancing', 'running'].includes(activity);
  return (
    <g
      transform="translate(400 120)"
      stroke={ink}
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
    >
      {up ? (
        <>
          <circle cy="-46" r="14" fill="#c98f62" stroke="none" />
          <path d="M0-30V8M0-20L-22-6M0-20L22-32M0 8L-18 34M0 8L20 26" />
          {activity === 'skipping' && (
            <path
              d="M-22-6Q-60-90 0-86T22-32M-22-6Q-34 52 0 52T22-32"
              stroke="#c23b32"
              strokeWidth="2.5"
            />
          )}
        </>
      ) : (
        <>
          <circle cx="-8" cy="-24" r="14" fill="#c98f62" stroke="none" />
          <path d="M-8-8V28H22V46M-8 4L18 6" />
          <path
            d="M12-6h26v18H12z"
            fill={activity === 'film' ? '#33475a' : '#fff'}
            strokeWidth="3"
          />
          <path d="M-28 30H4" stroke="#8b6a3e" strokeWidth="6" />
        </>
      )}
    </g>
  );
}

export function Scene(props: SceneProps) {
  const { level, setup, outcome } = props;
  if (level.mode === 'move') return <Limb {...props} />;
  if (level.mode === 'plan')
    return (
      <>
        <rect width="480" height="260" fill="#fdf3e1" />
        <rect y="150" width="480" height="110" fill="#e4c79c" />
        <Food id={String(setup.bone)} x={82} label="For bones" />
        <Food id={String(setup.muscle)} x={230} label="For muscles" />
        <Child activity={String(setup.activity)} />
        <Label x={400} y={202} size={15}>
          Activity
        </Label>
      </>
    );
  const used = Object.values(setup).map(String);
  return (
    <>
      <rect width="480" height="260" fill="#eaf2f6" />
      <Body used={used} />
      {Object.entries(setup).map(([slot, part], i, all) => {
        const y = 130 + (i - (all.length - 1) / 2) * (all.length > 4 ? 46 : 54);
        const [px, py] = partSpot[part];
        return (
          <g key={slot}>
            <path
              d={`M${px} ${py}L262 ${y}`}
              stroke="#b54708"
              strokeWidth="2.5"
              strokeDasharray="6 5"
            />
            <rect
              x="258"
              y={y - 20}
              width="214"
              height="40"
              rx="8"
              fill="#fff"
              stroke={outcome === 'solved' ? '#1d6b3a' : '#5d7687'}
              strokeWidth="3"
            />
            <Label x={365} y={y + 5} size={14}>
              {SLOTS[slot]}
            </Label>
          </g>
        );
      })}
    </>
  );
}
