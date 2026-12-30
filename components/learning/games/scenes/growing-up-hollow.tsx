import {
  ADULT_LABELS,
  BABY_LABELS,
  CARER_SHORT,
  CHANGE_SHORT,
  FOOD_SHORT,
  SHELTER_SHORT,
  STAGE_SHORT,
} from '@/lib/games/growing-up-hollow';
import { Label, Lines, ink, list, type SceneProps } from '../scene-kit';

function Uma({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse rx="30" ry="36" fill="#8a5a33" stroke={ink} strokeWidth="3" />
      <ellipse cy="12" rx="18" ry="22" fill="#f3ddc2" />
      <circle
        cx="-12"
        cy="-16"
        r="11"
        fill="#fff"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="12"
        cy="-16"
        r="11"
        fill="#fff"
        stroke={ink}
        strokeWidth="2"
      />
      <circle cx="-12" cy="-16" r="4" fill={ink} />
      <circle cx="12" cy="-16" r="4" fill={ink} />
      <path d="M-6-4h12l-6 9z" fill="#f2b01e" stroke={ink} strokeWidth="2" />
      <path
        d="M-30-6q-18 22-6 42M30-6q18 22 6 42"
        stroke="#6b4a2b"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}

function Hollow() {
  return (
    <>
      <rect width="480" height="260" fill="#e6f2df" />
      <path d="M196 260V66q44-52 88 0v194z" fill="#8a5a33" />
      <ellipse cx="240" cy="118" rx="34" ry="46" fill="#4a3220" />
      <path
        d="M196 84q-72-44-128-34M284 84q72-44 128-34"
        stroke="#8a5a33"
        strokeWidth="18"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="92" cy="42" r="30" fill="#5da85f" />
      <circle cx="388" cy="42" r="30" fill="#5da85f" />
      <rect y="232" width="480" height="28" fill="#8fce6e" />
    </>
  );
}

function BabyShape({ baby, x, y }: { baby: string; x: number; y: number }) {
  const bird = baby === 'chick' || baby === 'duckling';
  return (
    <g transform={`translate(${x} ${y})`}>
      {bird ? (
        <>
          <ellipse
            rx="24"
            ry="20"
            fill="#f7d154"
            stroke={ink}
            strokeWidth="3"
          />
          <circle
            cx="16"
            cy="-14"
            r="13"
            fill="#f7d154"
            stroke={ink}
            strokeWidth="3"
          />
          <path
            d="M28-14l14 4-14 6z"
            fill="#f28c28"
            stroke={ink}
            strokeWidth="2"
          />
          <circle cx="19" cy="-17" r="3" fill={ink} />
        </>
      ) : baby === 'baby' ? (
        <>
          <circle cy="-16" r="16" fill="#f3c6a5" stroke={ink} strokeWidth="3" />
          <path
            d="M-20 22q4-26 20-26t20 26z"
            fill="#7fc4e8"
            stroke={ink}
            strokeWidth="3"
          />
          <circle cx="-6" cy="-18" r="3" fill={ink} />
          <circle cx="6" cy="-18" r="3" fill={ink} />
        </>
      ) : (
        <>
          <ellipse
            rx="28"
            ry="20"
            fill={baby === 'lamb' ? '#fff' : '#c98d5e'}
            stroke={ink}
            strokeWidth="3"
          />
          <circle
            cx="28"
            cy="-12"
            r="14"
            fill={baby === 'lamb' ? '#f3ddc2' : '#c98d5e'}
            stroke={ink}
            strokeWidth="3"
          />
          <circle cx="32" cy="-15" r="3" fill={ink} />
          <path
            d="M-16 18v14M16 18v14"
            stroke={ink}
            strokeWidth="5"
            strokeLinecap="round"
          />
          {baby === 'lamb' &&
            list(5).map((i) => (
              <circle
                key={i}
                cx={-20 + i * 11}
                cy={-14 + (i % 2) * 8}
                r="8"
                fill="#fff"
                stroke="#d9c8a3"
                strokeWidth="2"
              />
            ))}
        </>
      )}
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  if (level.mode === 'match') {
    const babies = String(level.goal.babies ?? '').split(',');
    return (
      <>
        <Hollow />
        <Uma x={240} y={104} />
        {['a', 'b', 'c'].map((key, i) => (
          <g key={key}>
            <ellipse
              cx={92 + i * 148}
              cy="196"
              rx="62"
              ry="18"
              fill="#b08954"
              stroke="#7b5b36"
              strokeWidth="4"
            />
            <BabyShape baby={babies[i]} x={92 + i * 148} y={160} />
            <Label x={92 + i * 148} y={132} size={16}>
              {BABY_LABELS[babies[i]] ?? 'Baby'}
            </Label>
            <rect
              x={40 + i * 148}
              y="208"
              width="104"
              height="36"
              rx="10"
              fill="#01304c"
            />
            <Lines
              x={92 + i * 148}
              y={216}
              text={ADULT_LABELS[String(setup[key])] ?? 'Adult'}
              size={15}
              width={13}
              fill="#fff"
            />
          </g>
        ))}
      </>
    );
  }
  if (level.mode === 'needs') {
    const cards = [
      ['Food', FOOD_SHORT[String(setup.food)] ?? 'Food', '#fde8e8'],
      ['Shelter', SHELTER_SHORT[String(setup.shelter)] ?? 'Shelter', '#fff3d6'],
      ['Carer', CARER_SHORT[String(setup.carer)] ?? 'Carer', '#e2f2df'],
    ] as const;
    return (
      <>
        <Hollow />
        <Uma x={240} y={92} />
        <rect
          x="148"
          y="144"
          width="184"
          height="28"
          rx="14"
          fill="#fff"
          opacity="0.88"
        />
        <Label x={240} y={164} size={17}>
          Pack the care kit
        </Label>
        {cards.map(([title, value, colour], i) => (
          <g key={title}>
            <rect
              x={36 + i * 146}
              y="176"
              width="132"
              height="68"
              rx="14"
              fill={colour}
              stroke="#7b5b36"
              strokeWidth="4"
            />
            <Label x={102 + i * 146} y={196} size={15}>
              {title}
            </Label>
            <Lines
              x={102 + i * 146}
              y={224}
              text={value}
              size={15}
              width={14}
            />
          </g>
        ))}
      </>
    );
  }
  if (level.goal.kind === 'measure') {
    const height = Number(setup.height);
    const y = 224 - (height - 100) * 7;
    return (
      <>
        <rect width="480" height="260" fill="#fdf6e3" />
        <rect
          x="292"
          y="24"
          width="92"
          height="212"
          rx="10"
          fill="#fff"
          stroke="#7b5b36"
          strokeWidth="5"
        />
        {list(5).map((i) => {
          const cm = 100 + i * 5;
          const ty = 224 - (cm - 100) * 7;
          return (
            <g key={cm}>
              <path d={`M292 ${ty}h28`} stroke={ink} strokeWidth="3" />
              <Label x={356} y={ty + 5} size={15}>{`${cm}`}</Label>
            </g>
          );
        })}
        <path
          d={`M282 ${y}h112`}
          stroke="#e2574c"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <Label x={338} y={18} size={15}>
          cm
        </Label>
        <g transform="translate(168 224)">
          <circle
            cy={-(height - 62) * 2.2}
            r="22"
            fill="#f3c6a5"
            stroke={ink}
            strokeWidth="3"
          />
          <path
            d={`M0 ${-(height - 62) * 2.2 + 22}V-52M0-86l-38 26M0-86l38 26M0-52l-28 52M0-52l28 52`}
            stroke="#2f6f9f"
            strokeWidth="11"
            fill="none"
            strokeLinecap="round"
          />
        </g>
        <Uma x={62} y={66} />
        <rect
          x="24"
          y="150"
          width="196"
          height="86"
          rx="14"
          fill="#fff"
          stroke="#7b5b36"
          strokeWidth="4"
        />
        <Label x={122} y={180} size={17}>{`Now: ${height} cm`}</Label>
        <Lines
          x={122}
          y={206}
          text={`${CHANGE_SHORT[String(setup.change)] ?? ''} · ${CHANGE_SHORT[String(setup.other)] ?? ''}`}
          size={15}
          width={20}
        />
        {outcome === 'solved' && (
          <Label x={122} y={132} size={16}>
            Grew 7 cm!
          </Label>
        )}
      </>
    );
  }
  const stages = [setup.first, setup.second, setup.third];
  return (
    <>
      <Hollow />
      <Uma x={240} y={92} />
      {stages.map((stage, i) => (
        <g key={i}>
          <rect
            x={42 + i * 142}
            y="150"
            width="124"
            height="82"
            rx="14"
            fill={['#fde8e8', '#fff3d6', '#e2f2df'][i]}
            stroke="#7b5b36"
            strokeWidth="4"
          />
          <circle
            cx={104 + i * 142}
            cy={178}
            r={13 + i * 5}
            fill="#f3c6a5"
            stroke={ink}
            strokeWidth="3"
          />
          <Lines
            x={104 + i * 142}
            y={216}
            text={STAGE_SHORT[String(stage)] ?? 'Stage'}
            size={16}
            width={13}
          />
          {i < 2 && (
            <path
              d={`M${170 + i * 142} 190h16m-6-7 8 7-8 7`}
              stroke={ink}
              strokeWidth="4"
              fill="none"
              strokeLinecap="round"
            />
          )}
        </g>
      ))}
      <Label x={240} y={144} size={16}>
        Youngest to oldest
      </Label>
    </>
  );
}
