import {
  AMOUNT_SHORT,
  FOOD_LABELS,
  GROUP_SHORT,
  HELPER_SHORT,
  MEAL_SHORT,
  NEED_SHORT,
} from '@/lib/games/rainbow-lunchbox';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type SceneProps,
} from '../scene-kit';

function Bea({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse
        cx="-6"
        cy="-26"
        rx="20"
        ry="12"
        fill="#dff2fb"
        stroke={ink}
        strokeWidth="2"
        transform="rotate(-24)"
      />
      <ellipse
        cx="16"
        cy="-26"
        rx="18"
        ry="11"
        fill="#dff2fb"
        stroke={ink}
        strokeWidth="2"
        transform="rotate(24)"
      />
      <ellipse rx="30" ry="24" fill="#f7c948" stroke={ink} strokeWidth="3" />
      <path d="M-10-22v44M6-24v48" stroke={ink} strokeWidth="8" />
      <circle cx="20" cy="-6" r="4" fill={ink} />
      <path
        d="M18 6q6 5 12 0"
        stroke={ink}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M-30 0l-14 4 14 6z" fill={ink} />
    </g>
  );
}

function Meadow() {
  return (
    <>
      <rect width="480" height="260" fill="#e8f6df" />
      <circle cx="438" cy="36" r="22" fill="#ffc933" />
      <rect y="214" width="480" height="46" fill="#8fce6e" />
      {list(7).map((i) => (
        <g
          key={i}
          transform={`translate(${34 + i * 66} ${232 + (i % 2) * 12})`}
        >
          <circle r="6" fill={['#e2574c', '#f2b01e', '#9b7ede'][i % 3]} />
          <circle r="2.5" fill="#fff" />
        </g>
      ))}
    </>
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.mode === 'groups') {
    const foods = String(level.goal.foods ?? '').split(',');
    const colours = ['#fde8e8', '#fff3d6', '#e2f2df'];
    return (
      <>
        <Meadow />
        <Bea x={52} y={56} />
        <Label x={268} y={36} size={18}>
          Pack each food in its group
        </Label>
        {['a', 'b', 'c'].map((key, i) => (
          <g key={key}>
            <rect
              x={86 + i * 128}
              y="58"
              width="118"
              height="138"
              rx="14"
              fill={colours[i]}
              stroke="#7b5b36"
              strokeWidth="5"
            />
            <circle
              cx={145 + i * 128}
              cy="102"
              r="27"
              fill="#fff"
              stroke="#b99f77"
              strokeWidth="3"
            />
            <Lines
              x={145 + i * 128}
              y={98}
              text={FOOD_LABELS[foods[i]] ?? 'Food'}
              size={16}
              width={11}
            />
            <rect
              x={98 + i * 128}
              y="142"
              width="94"
              height="40"
              rx="10"
              fill="#01304c"
            />
            <Lines
              x={145 + i * 128}
              y={158}
              text={GROUP_SHORT[String(setup[key])] ?? 'Group'}
              size={15}
              width={12}
              fill="#fff"
            />
          </g>
        ))}
        <Label x={268} y={228} size={16}>
          {tested && outcome === 'solved'
            ? 'All sorted!'
            : 'Fruit & veg, starchy, protein, dairy, oils'}
        </Label>
      </>
    );
  }
  if (level.mode === 'balance') {
    const veg = Number(setup.veg);
    const water = Number(setup.water);
    const fill = Math.round((water / 500) * 118);
    return (
      <>
        <Meadow />
        <Bea x={56} y={58} />
        <circle
          cx="196"
          cy="138"
          r="82"
          fill="#fff"
          stroke="#7b5b36"
          strokeWidth="5"
        />
        <circle
          cx="196"
          cy="138"
          r="58"
          fill="#fdf6e3"
          stroke="#d9c8a3"
          strokeWidth="3"
        />
        {list(5).map((i) => (
          <g
            key={i}
            transform={`translate(${158 + (i % 3) * 38} ${112 + Math.floor(i / 3) * 44})`}
          >
            <circle
              r="16"
              fill={i < veg ? '#4b9a4f' : '#e3e8ea'}
              stroke={ink}
              strokeWidth="2"
            />
            {i < veg && (
              <path
                d="M0-16q4-10 14-10-2 10-14 10z"
                fill="#7fce6e"
                stroke={ink}
                strokeWidth="2"
              />
            )}
          </g>
        ))}
        <Lines
          x={196}
          y={222}
          text={`${MEAL_SHORT[String(setup.meal)] ?? 'Meal'} · ${veg} portions`}
          size={16}
          width={24}
        />
        <g>
          <rect
            x="356"
            y="52"
            width="58"
            height="142"
            rx="16"
            fill="#eaf6fd"
            stroke="#2f86bd"
            strokeWidth="5"
          />
          <rect
            x="361"
            y={189 - fill}
            width="48"
            height={fill}
            rx="10"
            fill="#2f86bd"
          />
          <rect x="372" y="34" width="26" height="20" rx="5" fill="#01304c" />
          <Label x={385} y={222} size={16}>{`${water} ml`}</Label>
          <Label x={385} y={244} size={15}>
            water
          </Label>
        </g>
        <rect
          className="ls-game-touch"
          x="340"
          y="40"
          width="92"
          height="170"
          fill="transparent"
          onClick={() => onSet('water', water >= 500 ? 0 : water + 100)}
        />
      </>
    );
  }
  const cards = [
    ['Body needs', NEED_SHORT[String(setup.need)] ?? 'Need', '#fde8e8'],
    ['Helped by', HELPER_SHORT[String(setup.helper)] ?? 'Food', '#fff3d6'],
    ['Amount', AMOUNT_SHORT[String(setup.amount)] ?? 'Amount', '#e2f2df'],
  ] as const;
  return (
    <>
      <Meadow />
      <Bea x={240} y={62} />
      {cards.map(([title, value, colour], i) => (
        <g key={title}>
          <rect
            x={42 + i * 142}
            y="116"
            width="128"
            height="88"
            rx="14"
            fill={colour}
            stroke="#7b5b36"
            strokeWidth="4"
          />
          <Label x={106 + i * 142} y={146} size={15}>
            {title}
          </Label>
          <Lines x={106 + i * 142} y={174} text={value} size={16} width={13} />
        </g>
      ))}
      <Label x={240} y={238} size={16}>
        {tested && outcome === 'solved'
          ? 'Bea feels strong and well!'
          : 'Energy, growing, repairing, water'}
      </Label>
    </>
  );
}
