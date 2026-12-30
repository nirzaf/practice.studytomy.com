import {
  FAIR_SHORT,
  MATERIAL_SHORT,
  OBJECT_LABELS,
  PROPERTY_LABELS,
  SOURCE_SHORT,
  STRIP_LABELS,
} from '@/lib/games/texture-trail';
import {
  Label,
  Lines,
  ink,
  list,
  wasTested,
  type SceneProps,
} from '../scene-kit';

function Skye({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-24 28q-42-6-34-52 4-30 34-34-18 34 8 58z"
        fill="#b5651d"
        stroke={ink}
        strokeWidth="3"
      />
      <ellipse rx="28" ry="32" fill="#c97b3d" stroke={ink} strokeWidth="3" />
      <ellipse cy="12" rx="16" ry="20" fill="#f3ddc2" />
      <circle cy="-38" r="20" fill="#c97b3d" stroke={ink} strokeWidth="3" />
      <path
        d="M-14-54l-4-16 14 8M14-54l4-16-14 8"
        fill="#c97b3d"
        stroke={ink}
        strokeWidth="3"
      />
      <circle cx="-7" cy="-40" r="3.5" fill={ink} />
      <circle cx="7" cy="-40" r="3.5" fill={ink} />
      <ellipse cy="-30" rx="5" ry="4" fill={ink} />
      <ellipse
        cx="18"
        cy="16"
        rx="11"
        ry="14"
        fill="#8a5a33"
        stroke={ink}
        strokeWidth="2"
      />
    </g>
  );
}

function Trail() {
  return (
    <>
      <rect width="480" height="260" fill="#dff0d8" />
      <path d="M0 260q150-70 250-58t230 30v28z" fill="#e8dcc0" />
      {list(5).map((i) => (
        <g key={i} transform={`translate(${36 + i * 112} 0)`}>
          <rect x="-6" y="70" width="12" height="80" fill="#8a5a33" />
          <circle cy="52" r="34" fill="#5da85f" />
        </g>
      ))}
    </>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  if (level.mode === 'describe') {
    const objects = String(level.goal.objects ?? '').split(',');
    return (
      <>
        <Trail />
        <Skye x={448} y={92} />
        <Label x={214} y={34} size={18}>
          Sorting hoops
        </Label>
        {['a', 'b', 'c'].map((key, i) => (
          <g key={key}>
            <ellipse
              cx={88 + i * 140}
              cy="142"
              rx="62"
              ry="72"
              fill="#ffffff"
              fillOpacity="0.72"
              stroke={['#e2574c', '#2f86bd', '#4b9a4f'][i]}
              strokeWidth="7"
            />
            <Lines
              x={88 + i * 140}
              y={118}
              text={OBJECT_LABELS[objects[i]] ?? 'Object'}
              size={16}
              width={12}
            />
            <rect
              x={38 + i * 140}
              y="150"
              width="100"
              height="38"
              rx="10"
              fill="#01304c"
            />
            <Label x={88 + i * 140} y={175} size={16} fill="#fff">
              {PROPERTY_LABELS[String(setup[key])] ?? 'Property'}
            </Label>
          </g>
        ))}
        <Label x={214} y={242} size={15}>
          Feel it, bend it, stretch it, look at it
        </Label>
      </>
    );
  }
  if (level.mode === 'origin') {
    const cards = [
      [
        'Material',
        MATERIAL_SHORT[String(setup.material)] ?? 'Material',
        '#fde8e8',
      ],
      [
        'Origin',
        setup.origin === 'natural' ? 'Natural' : 'Made by people',
        '#fff3d6',
      ],
      ['Comes from', SOURCE_SHORT[String(setup.source)] ?? 'Source', '#e2f2df'],
    ] as const;
    return (
      <>
        <Trail />
        <Skye x={84} y={104} />
        <rect
          x="150"
          y="52"
          width="220"
          height="76"
          rx="16"
          fill="#fff"
          stroke="#7b5b36"
          strokeWidth="5"
        />
        <Lines
          x={260}
          y={84}
          text={String(level.goal.object ?? 'Object')}
          size={20}
          width={18}
        />
        <Label x={260} y={114} size={15}>
          object or material?
        </Label>
        {cards.map(([title, value, colour], i) => (
          <g key={title}>
            <rect
              x={36 + i * 146}
              y="150"
              width="132"
              height="82"
              rx="14"
              fill={colour}
              stroke="#7b5b36"
              strokeWidth="4"
            />
            <Label x={102 + i * 146} y={178} size={15}>
              {title}
            </Label>
            <Lines
              x={102 + i * 146}
              y={206}
              text={value}
              size={16}
              width={14}
            />
          </g>
        ))}
      </>
    );
  }
  if (level.goal.kind === 'absorb') {
    const water = Number(setup.water);
    return (
      <>
        <rect width="480" height="260" fill="#fdf6e3" />
        <rect y="196" width="480" height="64" fill="#b08954" />
        <Skye x={54} y={96} />
        {['Paper towel', 'Cloth'].map((name, i) => (
          <g key={name}>
            <rect
              x={140 + i * 168}
              y="128"
              width="132"
              height="62"
              rx="10"
              fill={i === 0 ? '#fff' : '#bfe6f7'}
              stroke={ink}
              strokeWidth="3"
              strokeDasharray={i === 0 ? '7 6' : undefined}
            />
            {list(4).map((d) => (
              <path
                key={d}
                d={`M${172 + i * 168 + d * 24} 78q9 14 0 20-9-6 0-20z`}
                fill={d < water / 5 ? '#2f86bd' : '#d4dde3'}
              />
            ))}
            <Label x={206 + i * 168} y={164} size={16}>
              {name}
            </Label>
            <Label
              x={206 + i * 168}
              y={216}
              size={16}
            >{`${water} ml each`}</Label>
          </g>
        ))}
        <Label x={290} y={40} size={17}>
          Same water, height and time
        </Label>
        <Lines
          x={290}
          y={238}
          text={`Height: ${FAIR_SHORT[String(setup.height)] ?? 'same'} · Time: ${FAIR_SHORT[String(setup.time)] ?? 'same'}`}
          size={15}
          width={38}
        />
      </>
    );
  }
  const strips = [setup.first, setup.second];
  return (
    <>
      <rect width="480" height="260" fill="#fdf6e3" />
      <rect y="204" width="480" height="56" fill="#b08954" />
      <Skye x={52} y={100} />
      <Label x={272} y={36} size={18}>
        Test bench
      </Label>
      {strips.map((strip, i) => {
        const bendy =
          strip === 'rubber' || strip === 'elastic' || strip === 'card';
        const sag =
          tested && setup.weights === 'same' && bendy
            ? strip === 'card'
              ? 16
              : 34
            : 6;
        return (
          <g key={i}>
            <rect
              x={132 + i * 176}
              y="66"
              width="18"
              height="138"
              fill="#8a5a33"
            />
            <path
              d={`M${150 + i * 176} 78q58 ${sag} 104 0`}
              stroke={['#e2574c', '#2f86bd'][i]}
              strokeWidth="12"
              fill="none"
              strokeLinecap="round"
            />
            <path d={`M${254 + i * 176} 78v34`} stroke={ink} strokeWidth="4" />
            <rect
              x={236 + i * 176}
              y="112"
              width="36"
              height="34"
              rx="6"
              fill="#5b6b76"
              stroke={ink}
              strokeWidth="3"
            />
            <Label x={254 + i * 176} y={134} size={15} fill="#fff">
              kg
            </Label>
            <Lines
              x={202 + i * 176}
              y={176}
              text={STRIP_LABELS[String(strip)] ?? 'Strip'}
              size={16}
              width={14}
            />
          </g>
        );
      })}
      <Label
        x={272}
        y={238}
        size={16}
      >{`Weights: ${FAIR_SHORT[String(setup.weights)] ?? 'same'}`}</Label>
    </>
  );
}
