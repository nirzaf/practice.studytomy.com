import { STAGES } from '@/lib/games/life-nursery';
import { Arrow, Label, Lines, ink, list, type SceneProps } from '../scene-kit';
import { Outdoor, Room } from './backdrops';

function StagePicture({ stage, animal }: { stage: string; animal: string }) {
  switch (stage) {
    case 'egg':
      return (
        <g>
          <path d="M-30 12q30-30 60 0-30 22-60 0z" fill="#6fae55" />
          <ellipse
            cy="0"
            rx="7"
            ry="9"
            fill="#fff"
            stroke="#8fa3b0"
            strokeWidth="2"
          />
        </g>
      );
    case 'larva':
    case 'grub':
      return (
        <g>
          {list(5).map((i) => (
            <circle
              key={i}
              cx={-24 + i * 12}
              cy={i % 2 ? -3 : 3}
              r="10"
              fill={stage === 'grub' ? '#6a6f8a' : '#86b93c'}
              stroke={ink}
              strokeWidth="1.5"
            />
          ))}
          <circle cx="28" cy="0" r="2" fill={ink} />
        </g>
      );
    case 'pupa':
      return (
        <g>
          <path d="M-22-26H22" stroke="#7b5b36" strokeWidth="5" />
          <path
            d="M0-24q20 12 12 34-6 16-12 18-6-2-12-18-8-22 12-34z"
            fill="#9b7f3f"
            stroke="#5f4a1c"
            strokeWidth="2"
          />
          <path d="M-10-2H10M-11 8H11" stroke="#5f4a1c" strokeWidth="2" />
        </g>
      );
    case 'nymph':
      return (
        <g>
          <path
            d="M-10-6l-10-14M0-6V-22M10-6l10-14M-10 6l-10 14M0 6V22M10 6l10 14"
            stroke={ink}
            strokeWidth="2.5"
          />
          <ellipse rx="26" ry="9" fill="#8a8146" />
          <circle cx="25" r="8" fill="#8a8146" stroke={ink} />
        </g>
      );
    case 'spawn':
      return (
        <g>
          {list(9).map((i) => (
            <g key={i}>
              <circle
                cx={-18 + (i % 3) * 18}
                cy={-14 + Math.floor(i / 3) * 14}
                r="10"
                fill="#dcecf5"
                stroke="#8fb0c4"
              />
              <circle
                cx={-18 + (i % 3) * 18}
                cy={-14 + Math.floor(i / 3) * 14}
                r="3"
                fill={ink}
              />
            </g>
          ))}
        </g>
      );
    case 'tadpole':
      return (
        <g>
          <path d="M-2 0q-18-14-34 2 16 12 34 0" fill="#4a4038" />
          <ellipse cx="10" rx="18" ry="13" fill="#4a4038" />
          <circle cx="18" cy="-3" r="3" fill="#fff" />
        </g>
      );
    case 'baby':
    case 'child':
    case 'teen':
    case 'grown': {
      const size = { baby: 0.46, child: 0.64, teen: 0.79, grown: 0.9 }[stage];
      return (
        <g transform={`translate(0 ${32 - 32 * size}) scale(${size})`}>
          <circle cy="-26" r={stage === 'baby' ? 15 : 11} fill="#b97e54" />
          <path
            d="M-13-12H13L10 12H-10z"
            fill={
              {
                baby: '#f2b01e',
                child: '#c23b32',
                teen: '#3f7fb5',
                grown: '#3d8a5a',
              }[stage]
            }
          />
          <path
            d="M-6 12V32M6 12V32M-13-10L-20 8M13-10L20 8"
            stroke={ink}
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      );
    }
    default:
      if (animal === 'frog' || stage === 'froglet')
        return (
          <g transform={stage === 'froglet' ? 'scale(0.72)' : undefined}>
            {stage === 'froglet' && (
              <path d="M-22 4q-16-6-24 2 10 8 24 6z" fill="#5c9a4a" />
            )}
            <path
              d="M-20 14q-16-4-10-16M16 14q14 2 18 6"
              fill="none"
              stroke="#3f7a30"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <ellipse rx="26" ry="16" fill="#5c9a4a" />
            <circle cx="12" cy="-16" r="8" fill="#5c9a4a" />
            <circle cx="13" cy="-17" r="3.5" fill={ink} />
          </g>
        );
      if (animal === 'locust')
        return (
          <g>
            <path
              d="M-30 2q30-22 56-8l4 8-8 8h-44z"
              fill="#8aa53a"
              stroke="#4f6118"
              strokeWidth="2"
            />
            <path
              d="M-32 0Q0-24 20-8L-20 4z"
              fill="#c9b36a"
              stroke="#6b5a1f"
              strokeWidth="2"
            />
            <path
              d="M-4 6L-20-18-28 24M8 9l-4 14M18 8l5 14"
              fill="none"
              stroke="#4f6118"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path d="M26-6l9-14" stroke="#4f6118" strokeWidth="2" />
            <circle cx="24" cy="-2" r="2.5" fill={ink} />
          </g>
        );
      if (animal === 'dragonfly')
        return (
          <g>
            <path
              d="M0 0q-18-34-30-26 0 18 30 26zM2 0q18-34 30-26 0 18-30 26zM0 2q-22 26-30 18 4-14 30-18zM2 2q22 26 30 18-4-14-30-18z"
              fill="#cfe6f5"
              stroke="#5d8aa5"
            />
            <path
              d="M-34 2H20"
              stroke="#2f7f8a"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <circle cx="24" r="8" fill="#2f7f8a" />
          </g>
        );
      if (animal === 'ladybird' || animal === 'beetle')
        return (
          <g>
            <circle cx="0" cy="-16" r="10" fill={ink} />
            <circle
              r="21"
              cy="4"
              fill={animal === 'ladybird' ? '#c9302a' : '#5a3b7a'}
            />
            <path d="M0-17V25" stroke={ink} strokeWidth="3" />
            {animal === 'ladybird' &&
              [
                [-10, -2],
                [10, -2],
                [-9, 12],
                [9, 12],
              ].map(([x, y]) => (
                <circle key={`${x}${y}`} cx={x} cy={y} r="4" fill={ink} />
              ))}
          </g>
        );
      return (
        <g>
          <path
            d="M-2 0q-40-36-36-4 2 14 18 12-12 22 18 6zM2 0q40-36 36-4-2 14-18 12 12 22-18 6z"
            fill="#e8772e"
            stroke="#7a3208"
            strokeWidth="2"
          />
          <path
            d="M0-16V20"
            stroke={ink}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path d="M0-16l-8-12M0-16l8-12" stroke={ink} strokeWidth="2" />
        </g>
      );
  }
}

function Track({
  stages,
  animal,
  y,
  solved,
  title,
}: {
  stages: readonly string[];
  animal: string;
  y: number;
  solved: boolean;
  title?: string;
}) {
  const step = stages.length === 4 ? 116 : 146;
  const first = 240 - ((stages.length - 1) * step) / 2;
  return (
    <g>
      {title && (
        <Label x={12} y={y - 48} size={16} anchor="start">
          {title}
        </Label>
      )}
      {stages.map((stage, i) => (
        <g
          key={`${i}-${stage}`}
          transform={`translate(${first + i * step} ${y})`}
        >
          <circle
            r="41"
            fill="#fff"
            stroke={solved ? '#1d6b3a' : '#7b5b36'}
            strokeWidth="4"
          />
          <StagePicture stage={stage} animal={animal} />
          {!title && (
            <Lines x={0} y={62} text={STAGES[stage]} size={15} width={13} />
          )}
          {i > 0 && (
            <Arrow from={[-step + 44, 0]} to={[-58, 0]} color="#b54708" />
          )}
        </g>
      ))}
    </g>
  );
}

const plate: Readonly<Record<string, string>> = {
  protein: '#b5542f',
  carbohydrate: '#f0cf72',
  fibre: '#6fae55',
};

export function Scene({ level, setup, outcome }: SceneProps) {
  const solved = outcome === 'solved';
  if (level.mode === 'cycle')
    return (
      <>
        <Outdoor look="meadow" horizon={216} />
        <Track
          stages={Object.values(setup).map(String)}
          animal={String(level.goal.animal)}
          y={118}
          solved={solved}
        />
      </>
    );
  if (level.mode === 'compare') {
    const line = (value: unknown) => [
      'egg',
      ...(value === 'nymph' ? ['nymph'] : ['grub', 'pupa']),
      'adult',
    ];
    return (
      <>
        <Outdoor look="meadow" horizon={216} />
        <g transform="translate(0 4) scale(1 0.98)">
          <Track
            stages={line(setup.beetle)}
            animal="beetle"
            y={76}
            solved={solved}
            title="Beetle"
          />
          <Track
            stages={line(setup.locust)}
            animal="locust"
            y={208}
            solved={solved}
            title="Locust"
          />
        </g>
      </>
    );
  }
  if (level.mode === 'meal') {
    const entries = Object.entries(setup);
    const needs: Readonly<Record<string, string>> = {
      repair: 'Grow and repair',
      energy: 'Energy',
      gut: 'Stay healthy',
    };
    return (
      <>
        <Room look="home" floor={260} furnished={false} />
        {entries.map(([need, food], i) => (
          <g key={need} transform={`translate(${84 + i * 156} 118)`}>
            <circle
              r="62"
              fill="#fff"
              stroke={solved ? '#1d6b3a' : '#8fa3b0'}
              strokeWidth="5"
            />
            {food === 'carbohydrate'
              ? list(6).map((n) => (
                  <path
                    key={n}
                    d={`M-34 ${-22 + n * 9}q17-14 34 0t34 0`}
                    fill="none"
                    stroke="#dba93a"
                    strokeWidth="6"
                  />
                ))
              : list(11).map((n) => (
                  <ellipse
                    key={n}
                    cx={-28 + (n % 4) * 19}
                    cy={-20 + Math.floor(n / 4) * 20}
                    rx="10"
                    ry={food === 'fibre' ? 13 : 8}
                    fill={plate[food]}
                    stroke={ink}
                    strokeWidth="1"
                  />
                ))}
            <Label x={0} y={92} size={15}>
              {needs[need]}
            </Label>
            <Label x={0} y={114} size={15} fill="#8a3503">
              {food === 'fibre'
                ? 'vegetables'
                : food === 'protein'
                  ? 'beans'
                  : 'pasta'}
            </Label>
          </g>
        ))}
      </>
    );
  }
  const young = String(level.goal.young);
  const place = String(setup.place);
  return (
    <>
      <rect
        width="480"
        height="260"
        fill={
          place === 'pond'
            ? '#7cc0e2'
            : place === 'nest'
              ? '#dcebf5'
              : '#cfe6f5'
        }
      />
      {place === 'pond' && (
        <path
          d="M60 260q-14-40 4-70t0-60M410 260q14-40-4-70t0-60"
          fill="none"
          stroke="#2f8a72"
          strokeWidth="9"
        />
      )}
      {place === 'field' && (
        <>
          <rect y="180" width="480" height="80" fill="#8fbf6a" />
          <path
            d="M360 180V120M400 180V120M440 180V120M340 140H460"
            stroke="#7b5b36"
            strokeWidth="6"
          />
        </>
      )}
      {place === 'nest' && (
        <>
          <path d="M0 214H480" stroke="#7b5b36" strokeWidth="18" />
          <path
            d="M120 156q100 90 200 0-10 60-100 60t-100-60z"
            fill="#a97b4b"
            stroke="#6b4a22"
            strokeWidth="4"
          />
        </>
      )}
      <g transform="translate(220 150)">
        {young === 'tadpole' ? (
          <g transform="scale(1.9)">
            <StagePicture stage="tadpole" animal="frog" />
          </g>
        ) : young === 'lamb' ? (
          <g>
            <path
              d="M-26 20v28M-12 20v28M16 20v28M28 20v28"
              stroke={ink}
              strokeWidth="6"
            />
            {list(8).map((i) => (
              <circle
                key={i}
                cx={-30 + (i % 4) * 20}
                cy={i < 4 ? -4 : 14}
                r="16"
                fill="#fff"
                stroke="#c6d3db"
              />
            ))}
            <ellipse cx="48" cy="-14" rx="14" ry="18" fill="#4a4038" />
            <circle cx="52" cy="-18" r="3" fill="#fff" />
          </g>
        ) : (
          <g>
            {/* A bare blue tit chick begging: beak wide open, a little down. */}
            <g strokeLinecap="round" strokeLinejoin="round">
              <path
                d="M-14-38l-5-9M-6-42l-1-11M6-42l2-11M14-38l6-8"
                fill="none"
                stroke="#8d8f96"
                strokeWidth="2.5"
              />
              <path
                d="M-30 16c-14 0-18 10-14 20 9 2 17-4 20-10zM30 16c14 0 18 10 14 20-9 2-17-4-20-10z"
                fill="#c98a75"
                stroke={ink}
                strokeWidth="2.5"
              />
              <ellipse
                cy="24"
                rx="32"
                ry="27"
                fill="#e3a893"
                stroke={ink}
                strokeWidth="2.5"
              />
              <circle
                cy="-18"
                r="25"
                fill="#e3a893"
                stroke={ink}
                strokeWidth="2.5"
              />
              <path
                d="M-17-14 0-31l17 17L0 4z"
                fill="#ffd23f"
                stroke="#8a5b00"
                strokeWidth="2.5"
              />
              <path d="M-9-14 0-23l9 9-9 10z" fill="#d9534f" />
              <circle cx="-17" cy="-25" r="3.5" fill={ink} />
              <circle cx="17" cy="-25" r="3.5" fill={ink} />
            </g>
            {place === 'nest' && (
              <path
                d="M-88 16q88 62 176 0-14 48-88 48T-88 16z"
                fill="#b98a58"
                stroke="#6b4a22"
                strokeWidth="4"
              />
            )}
          </g>
        )}
      </g>
      <rect
        x="16"
        y="14"
        width="448"
        height="34"
        rx="8"
        fill="#fff"
        stroke={solved ? '#1d6b3a' : '#5d7687'}
        strokeWidth="3"
      />
      <Label
        x={240}
        y={37}
        size={16}
      >{`Breathes with ${setup.breathing}. Food: ${{ milk: 'milk', weed: 'pond plants', insects: 'insects' }[String(setup.feeding)]}`}</Label>
    </>
  );
}
