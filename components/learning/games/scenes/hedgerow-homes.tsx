import {
  HABITATS,
  creatureLabel,
  habitatLabel,
} from '@/lib/games/hedgerow-homes';
import { Label, ink, list, wasTested, type SceneProps } from '../scene-kit';

const ZONES = ['pond', 'hedgerow', 'woodland', 'seashore'] as const;
const zoneX = (habitat: string) =>
  60 + Math.max(0, ZONES.indexOf(habitat as never)) * 120;

function Creature({ kind, x, y }: { kind: string; x: number; y: number }) {
  const body: Record<string, string> = {
    frog: '#5aa64b',
    dormouse: '#c98d4b',
    woodlouse: '#7a7f87',
    crab: '#d95f43',
    bluebell: '#6a7fd7',
    ladybird: '#d93a2b',
    hedgehog: '#8a6a45',
    robin: '#a9744f',
    earthworm: '#d98a9e',
    newt: '#7a9a4b',
  };
  const fill = body[kind] ?? '#c98d4b';
  if (kind === 'bluebell')
    return (
      <g transform={`translate(${x} ${y})`}>
        {[-18, 0, 18].map((dx) => (
          <g key={dx}>
            <path d={`M${dx} 26 V-16`} stroke="#4b9a4f" strokeWidth="5" />
            <path
              d={`M${dx - 9} -16 h18 l-4 18 h-10z`}
              fill={fill}
              stroke={ink}
              strokeWidth="2"
            />
          </g>
        ))}
      </g>
    );
  if (kind === 'earthworm')
    return (
      <path
        d={`M${x - 34} ${y + 14} q18 -26 36 0 q18 24 36 -2`}
        fill="none"
        stroke={fill}
        strokeWidth="13"
        strokeLinecap="round"
      />
    );
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse
        cx="0"
        cy="8"
        rx="34"
        ry="24"
        fill={fill}
        stroke={ink}
        strokeWidth="3"
      />
      <circle
        cx="28"
        cy="-10"
        r="17"
        fill={fill}
        stroke={ink}
        strokeWidth="3"
      />
      <circle cx="33" cy="-14" r="3.5" fill={ink} />
      {(kind === 'dormouse' || kind === 'hedgehog') && (
        <path
          d="M-34 2 q-26 18 -8 30"
          fill="none"
          stroke={fill}
          strokeWidth="9"
          strokeLinecap="round"
        />
      )}
      {kind === 'hedgehog' &&
        list(6).map((i) => (
          <path
            key={i}
            d={`M${-28 + i * 11} -8 l-4 -14`}
            stroke={ink}
            strokeWidth="4"
          />
        ))}
      {kind === 'robin' && <circle cx="24" cy="2" r="13" fill="#e2574c" />}
      {kind === 'crab' && (
        <>
          <circle
            cx="46"
            cy="-26"
            r="12"
            fill={fill}
            stroke={ink}
            strokeWidth="3"
          />
          <circle
            cx="-46"
            cy="-26"
            r="12"
            fill={fill}
            stroke={ink}
            strokeWidth="3"
          />
        </>
      )}
      {kind === 'ladybird' && (
        <>
          <circle cx="-12" cy="2" r="5" fill={ink} />
          <circle cx="8" cy="14" r="5" fill={ink} />
          <path d="M0 -14 V30" stroke={ink} strokeWidth="4" />
        </>
      )}
      {kind === 'frog' && (
        <>
          <circle
            cx="18"
            cy="-26"
            r="8"
            fill={fill}
            stroke={ink}
            strokeWidth="3"
          />
          <circle
            cx="38"
            cy="-26"
            r="8"
            fill={fill}
            stroke={ink}
            strokeWidth="3"
          />
        </>
      )}
    </g>
  );
}

function Zone({ habitat, active }: { habitat: string; active: boolean }) {
  const x = zoneX(habitat) - 60;
  return (
    <g>
      <rect
        x={x}
        y="34"
        width="120"
        height="196"
        fill={HABITATS[habitat]?.colour ?? '#dddddd'}
        stroke={active ? '#b54708' : ink}
        strokeWidth={active ? 6 : 2}
      />
      {habitat === 'pond' && (
        <>
          <ellipse cx={x + 34} cy="196" rx="24" ry="9" fill="#4b9a4f" />
          <ellipse cx={x + 82} cy="214" rx="20" ry="8" fill="#4b9a4f" />
          <path
            d={`M${x + 16} 226 V168 M${x + 104} 226 V176`}
            stroke="#4b7a3f"
            strokeWidth="6"
          />
        </>
      )}
      {habitat === 'hedgerow' && (
        <>
          {list(5).map((i) => (
            <circle
              key={i}
              cx={x + 22 + i * 20}
              cy={120 + (i % 2) * 34}
              r="27"
              fill="#4b8a3f"
            />
          ))}
          <circle cx={x + 36} cy="112" r="6" fill="#c22f2f" />
          <circle cx={x + 78} cy="140" r="6" fill="#c22f2f" />
          <path
            d={`M${x + 8} 226 q52 -18 104 0`}
            stroke="#2f86bd"
            strokeWidth="7"
            fill="none"
          />
        </>
      )}
      {habitat === 'woodland' && (
        <>
          <path
            d={`M${x + 24} 230 V84 M${x + 96} 230 V96`}
            stroke="#6b4a2a"
            strokeWidth="13"
          />
          <circle cx={x + 24} cy="70" r="30" fill="#5a8a4a" />
          <circle cx={x + 96} cy="82" r="26" fill="#5a8a4a" />
          <rect
            x={x + 22}
            y="196"
            width="78"
            height="24"
            rx="12"
            fill="#8a5a33"
            stroke={ink}
            strokeWidth="3"
          />
          {list(6).map((i) => (
            <ellipse
              key={i}
              cx={x + 16 + i * 18}
              cy="228"
              rx="10"
              ry="5"
              fill="#c98d4b"
            />
          ))}
        </>
      )}
      {habitat === 'seashore' && (
        <>
          <path
            d={`M${x} 150 q30 -18 60 0 q30 18 60 0 V230 H${x}Z`}
            fill="#7fc4e8"
          />
          <ellipse cx={x + 38} cy="196" rx="30" ry="14" fill="#9aa5ad" />
          <ellipse cx={x + 86} cy="216" rx="26" ry="12" fill="#7b8a94" />
        </>
      )}
      <Label x={x + 60} y={24} size={15}>
        {habitatLabel(habitat)}
      </Label>
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);
  const creature = String(level.goal.creature ?? '');
  const activeHabitat =
    level.mode === 'home'
      ? String(setup.habitat)
      : level.mode === 'needs'
        ? String(level.goal.habitat)
        : setup.spot === 'pond-water'
          ? 'pond'
          : setup.spot === 'beach-sand'
            ? 'seashore'
            : setup.spot === 'sunny-leaves'
              ? 'hedgerow'
              : 'woodland';
  const cx = zoneX(activeHabitat);
  const qty = Number(setup.qty ?? 1);

  return (
    <>
      <rect width="480" height="260" fill="#dff0f8" />
      {ZONES.map((habitat) => (
        <Zone
          key={habitat}
          habitat={habitat}
          active={habitat === activeHabitat}
        />
      ))}
      <Creature kind={creature} x={cx} y={level.mode === 'micro' ? 168 : 132} />
      <Label x={cx} y={level.mode === 'micro' ? 130 : 94} size={16}>
        {creatureLabel(creature)}
      </Label>
      {list(Math.min(6, qty)).map((i) => (
        <g
          key={i}
          transform={`translate(${Math.min(cx - 50, 206) + i * 20} 240)`}
        >
          <circle r="8" fill="#fff" stroke={ink} strokeWidth="2" />
          <path
            d="M-4 2 q4 -8 8 0"
            fill="none"
            stroke="#4b9a4f"
            strokeWidth="3"
          />
        </g>
      ))}
      <Label x={466} y={254} size={15} anchor="end">
        {`${String(level.goal.qtyLabel)}: ${qty}`}
      </Label>
      {level.mode === 'micro' && (
        <g>
          {(setup.spot === 'sunny-path' || setup.spot === 'sunny-leaves') && (
            <circle
              cx="442"
              cy="52"
              r="20"
              fill="#ffc933"
              stroke={ink}
              strokeWidth="2"
            />
          )}
          <rect
            x="118"
            y="196"
            width="244"
            height="30"
            rx="15"
            fill="#8a5a33"
            stroke={ink}
            strokeWidth="3"
          />
          <Label x={240} y={217} size={15} fill="#fff">
            {setup.spot === 'sunny-leaves'
              ? 'Sunny leaves'
              : 'Log and leaf litter'}
          </Label>
        </g>
      )}
      {tested && (
        <>
          <rect
            x="112"
            y="30"
            width="256"
            height="28"
            rx="14"
            fill="#fff"
            stroke={ink}
            strokeWidth="2"
          />
          <Label x={240} y={50} size={16}>
            {outcome === 'solved'
              ? 'Food, water and shelter!'
              : 'Something is missing…'}
          </Label>
        </>
      )}
      {level.mode === 'home' &&
        ZONES.map((habitat) => (
          <rect
            key={habitat}
            className="ls-game-touch"
            x={zoneX(habitat) - 60}
            y="34"
            width="120"
            height="196"
            fill="transparent"
            onClick={() => onSet('habitat', habitat)}
          />
        ))}
    </>
  );
}
