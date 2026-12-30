import { minus } from '@/lib/games/words';
import { COATS, SEASONS, SYMBOLS, seasonLabel } from '@/lib/games/season-wheel';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type SceneProps,
} from '../scene-kit';
import { Outdoor, Room } from './backdrops';

const ORDER = ['spring', 'summer', 'autumn', 'winter'] as const;

function Fox({ x, y, coat }: { x: number; y: number; coat: string }) {
  const fill =
    coat === 'white-thick'
      ? '#ffffff'
      : coat === 'brown-thin'
        ? '#b07a45'
        : '#d8c3a5';
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-44 18 q-44 26 -18 44 q34 8 52 -22z"
        fill={fill}
        stroke={ink}
        strokeWidth="3"
      />
      {coat.startsWith('patchy') && (
        <ellipse cx="-52" cy="38" rx="17" ry="12" fill="#ffffff" />
      )}
      <ellipse
        cx="0"
        cy="22"
        rx="48"
        ry="30"
        fill={fill}
        stroke={ink}
        strokeWidth="3"
      />
      {coat.startsWith('patchy') && (
        <ellipse cx="-14" cy="16" rx="20" ry="14" fill="#ffffff" />
      )}
      <circle cx="44" cy="-8" r="25" fill={fill} stroke={ink} strokeWidth="3" />
      <path
        d="M28 -28 l-6 -20 l20 12z M54 -28 l8 -20 l12 20z"
        fill={fill}
        stroke={ink}
        strokeWidth="3"
      />
      <path
        d="M64 -12 L92 -2 L64 8Z"
        fill={fill}
        stroke={ink}
        strokeWidth="3"
      />
      <circle cx="50" cy="-13" r="4" fill={ink} />
      <circle cx="90" cy="-2" r="4" fill={ink} />
      <path
        d="M-24 48 V66 M24 48 V66"
        stroke={ink}
        strokeWidth="7"
        strokeLinecap="round"
      />
    </g>
  );
}

function Wheel({ active }: { active: string }) {
  const paths = [
    'M150 130 L150 34 A96 96 0 0 1 246 130 Z',
    'M150 130 L246 130 A96 96 0 0 1 150 226 Z',
    'M150 130 L150 226 A96 96 0 0 1 54 130 Z',
    'M150 130 L54 130 A96 96 0 0 1 150 34 Z',
  ];
  const labelSpots: [number, number][] = [
    [196, 82],
    [196, 186],
    [104, 186],
    [104, 82],
  ];
  return (
    <g>
      {ORDER.map((season, i) => (
        <path
          key={season}
          d={paths[i]}
          fill={SEASONS[season].colour}
          stroke={active === season ? '#b54708' : ink}
          strokeWidth={active === season ? 7 : 3}
        />
      ))}
      {ORDER.map((season, i) => (
        <Label key={season} x={labelSpots[i][0]} y={labelSpots[i][1]} size={16}>
          {seasonLabel(season)}
        </Label>
      ))}
      <circle
        cx="150"
        cy="130"
        r="17"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
    </g>
  );
}

function WeatherIcon({
  symbol,
  x,
  y,
}: {
  symbol: string;
  x: number;
  y: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {symbol === 'sunny' && (
        <>
          <circle r="26" fill="#ffc933" stroke={ink} strokeWidth="3" />
          {list(8).map((i) => (
            <path
              key={i}
              d="M0 -34 V-46"
              stroke="#e08a3c"
              strokeWidth="6"
              strokeLinecap="round"
              transform={`rotate(${i * 45})`}
            />
          ))}
        </>
      )}
      {symbol !== 'sunny' && (
        <path
          d="M-38 18 a24 24 0 0 1 8 -47 a30 30 0 0 1 54 -8 a22 22 0 0 1 14 55z"
          fill="#c9d4dc"
          stroke={ink}
          strokeWidth="3"
        />
      )}
      {symbol === 'rainy' &&
        list(4).map((i) => (
          <path
            key={i}
            d={`M${-30 + i * 20} 28 l-7 22`}
            stroke="#2f86bd"
            strokeWidth="6"
            strokeLinecap="round"
          />
        ))}
      {symbol === 'snowy' &&
        list(4).map((i) => (
          <text
            key={i}
            x={-36 + i * 24}
            y="52"
            fontSize="26"
            fontWeight="700"
            fill="#2a78aa"
          >
            *
          </text>
        ))}
      {symbol === 'windy' &&
        list(3).map((i) => (
          <path
            key={i}
            d={`M-42 ${30 + i * 16} q42 -16 84 0`}
            fill="none"
            stroke="#7b8a94"
            strokeWidth="6"
            strokeLinecap="round"
          />
        ))}
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);

  if (level.mode === 'daylight') {
    const heights: Record<string, number> = {
      low: 52,
      'medium-low': 84,
      medium: 112,
      high: 148,
    };
    const h = heights[String(setup.sunPath)] ?? 80;
    const hours = Number(setup.dayLength);
    const neverRises = setup.sunPath === 'never-rises';
    return (
      <>
        <Outdoor look="meadow" horizon={196} />
        {!neverRises && (
          <path
            d={`M52 196 Q240 ${196 - h * 2} 428 196`}
            fill="none"
            stroke="#e08a3c"
            strokeWidth="5"
            strokeDasharray="10 8"
          />
        )}
        {neverRises ? (
          <circle
            cx="240"
            cy="226"
            r="18"
            fill="#ffc933"
            fillOpacity=".35"
            stroke={ink}
            strokeWidth="2"
            strokeDasharray="4 4"
          />
        ) : (
          <circle
            cx="240"
            cy={196 - h}
            r="24"
            fill="#ffc933"
            stroke={ink}
            strokeWidth="3"
          />
        )}
        <Label
          x={neverRises ? 330 : 240}
          y={neverRises ? 150 : 160 - h}
          size={16}
        >
          {neverRises ? 'Sun stays below the horizon' : 'Sun’s path'}
        </Label>
        <g transform="translate(98 158) scale(.8)">
          <Fox x={0} y={0} coat={String(setup.coat)} />
        </g>
        <Label x={112} y={238} size={15}>
          {COATS[String(setup.coat)] ?? 'Alba’s coat'}
        </Label>
        <rect
          x="268"
          y="214"
          width="180"
          height="20"
          rx="10"
          fill="#fff"
          stroke={ink}
          strokeWidth="3"
        />
        <rect
          x="268"
          y="214"
          width={Math.min(180, hours * 10)}
          height="20"
          rx="10"
          fill="#f6c945"
        />
        <Label x={358} y={254} size={16}>
          {`Daylight: about ${hours} hours`}
        </Label>
      </>
    );
  }

  if (level.mode === 'record') {
    const temp = Number(setup.temperature);
    return (
      <>
        <Room look="home" floor={260} furnished={false} />
        <rect
          x="42"
          y="28"
          width="250"
          height="204"
          rx="12"
          fill="#fff"
          stroke={ink}
          strokeWidth="4"
        />
        <Label x={167} y={60} size={18}>
          Weather diary
        </Label>
        <WeatherIcon symbol={String(setup.symbol)} x={132} y={118} />
        <Label x={132} y={196} size={17}>
          {SYMBOLS[String(setup.symbol)] ?? 'Weather'}
        </Label>
        <g>
          <rect
            x="238"
            y="76"
            width="20"
            height="104"
            rx="10"
            fill="#eef3f6"
            stroke={ink}
            strokeWidth="3"
          />
          <rect
            x="242"
            y={176 - Math.max(0, Math.min(96, (temp + 5) * 2.6))}
            width="12"
            height={Math.max(4, Math.min(96, (temp + 5) * 2.6))}
            fill="#d93a2b"
          />
          <circle
            cx="248"
            cy="192"
            r="15"
            fill="#d93a2b"
            stroke={ink}
            strokeWidth="3"
          />
          <Label x={248} y={228} size={16}>
            {`${minus(temp)} °C`}
          </Label>
        </g>
        <Fox
          x={382}
          y={118}
          coat={
            setup.symbol === 'snowy'
              ? 'white-thick'
              : setup.symbol === 'sunny'
                ? 'brown-thin'
                : 'patchy'
          }
        />
        <Lines
          x={382}
          y={210}
          size={15}
          width={20}
          text={
            level.goal.thirdKind === 'season'
              ? `Season: ${seasonLabel(setup.third)}`
              : 'Dressed for the day'
          }
        />
        {tested && outcome === 'solved' && (
          <Label x={382} y={44} size={16}>
            Diary complete!
          </Label>
        )}
      </>
    );
  }

  // seasons
  const season = String(setup.season);
  const coat =
    season === 'winter'
      ? 'white-thick'
      : season === 'summer'
        ? 'brown-thin'
        : 'patchy';
  return (
    <>
      <Room look="home" floor={260} furnished={false} />
      <Wheel active={season} />
      {ORDER.map((s, i) => (
        <rect
          key={s}
          className="ls-game-touch"
          x={i < 2 ? 150 : 54}
          y={i === 0 || i === 3 ? 34 : 130}
          width="96"
          height="96"
          fill="transparent"
          onClick={() => onSet('season', s)}
        />
      ))}
      <Fox x={372} y={128} coat={coat} />
      <Label x={372} y={216} size={16}>
        {`Alba in ${seasonLabel(season).toLowerCase()}`}
      </Label>
      {season === 'spring' &&
        list(5).map((i) => (
          <circle
            key={i}
            cx={308 + i * 30}
            cy={52 + (i % 2) * 18}
            r="10"
            fill="#f2a7c3"
            stroke={ink}
            strokeWidth="2"
          />
        ))}
      {season === 'autumn' &&
        list(6).map((i) => (
          <ellipse
            key={i}
            cx={300 + i * 28}
            cy={56 + (i % 3) * 20}
            rx="12"
            ry="7"
            fill="#e08a3c"
            stroke={ink}
            strokeWidth="2"
          />
        ))}
      {season === 'winter' &&
        list(6).map((i) => (
          <text
            key={i}
            x={296 + i * 30}
            y={66 + (i % 2) * 24}
            fontSize="28"
            fontWeight="700"
            fill="#2a78aa"
          >
            *
          </text>
        ))}
      {season === 'summer' && (
        <circle
          cx="438"
          cy="52"
          r="24"
          fill="#ffc933"
          stroke={ink}
          strokeWidth="3"
        />
      )}
    </>
  );
}
