import { Label, ink, list, wasTested, type SceneProps } from '../scene-kit';
import { Room } from './backdrops';

function Cat({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="14" rx="26" ry="20" fill="#e8a04c" />
      <circle cx="0" cy="-12" r="20" fill="#f2b56b" />
      <path d="M-18-24l-4-16 16 8zM18-24l4-16-16 8z" fill="#e8a04c" />
      <circle cx="-7" cy="-14" r="3" fill={ink} />
      <circle cx="7" cy="-14" r="3" fill={ink} />
      <path d="M-4-5q4 4 8 0" fill="none" stroke={ink} strokeWidth="2" />
      <path
        d="M24 24q26-4 22-28"
        fill="none"
        stroke="#e8a04c"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <Label x={0} y={52} size={15}>
        Sami
      </Label>
    </g>
  );
}

function Money({ tens, ones }: { tens: number; ones: number }) {
  return (
    <g>
      <Label x={140} y={118} size={16}>
        {`10 QAR notes: ${tens}`}
      </Label>
      {list(tens).map((i) => (
        <g
          key={i}
          transform={`translate(${52 + (i % 3) * 62} ${130 + Math.floor(i / 3) * 34})`}
        >
          <rect
            width="56"
            height="28"
            rx="4"
            fill="#7fb069"
            stroke="#386641"
            strokeWidth="3"
          />
          <Label x={28} y={20} size={15} fill="#fff">
            10
          </Label>
        </g>
      ))}
      <Label x={360} y={118} size={16}>
        {`1 QAR coins: ${ones}`}
      </Label>
      {list(Math.min(ones, 20)).map((i) => (
        <g
          key={i}
          transform={`translate(${292 + (i % 5) * 34} ${142 + Math.floor(i / 5) * 34})`}
        >
          <circle r="14" fill="#f2c14e" stroke="#8a6210" strokeWidth="3" />
          <Label x={0} y={6} size={15}>
            1
          </Label>
        </g>
      ))}
    </g>
  );
}

export function Scene({ level, setup, outcome }: SceneProps) {
  const tested = wasTested(outcome);
  const built = Number(setup.tens) * 10 + Number(setup.ones);
  const headline =
    level.mode === 'add'
      ? `${level.goal.a} QAR + ${level.goal.b} QAR`
      : level.mode === 'subtract'
        ? `Price ${level.goal.price} QAR · Paid ${level.goal.paid} QAR`
        : String(level.goal.equation);
  return (
    <>
      <Room look="market" floor={260} />
      {list(8).map((i) => (
        <path
          key={i}
          d={`M${i * 60} 0h60l-12 44H${i * 60 + 12}z`}
          fill={i % 2 ? '#e2574c' : '#fff3e0'}
          stroke="#b54708"
          strokeWidth="2"
        />
      ))}
      <rect y="238" width="480" height="22" fill="#a9743f" />
      <rect
        x="92"
        y="54"
        width="296"
        height="44"
        rx="8"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
      <Label x={240} y={84} size={20}>
        {headline}
      </Label>
      <Money tens={Number(setup.tens)} ones={Number(setup.ones)} />
      <Cat x={40} y={200} />
      <rect
        x="330"
        y="210"
        width="132"
        height="36"
        rx="8"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
      <Label x={396} y={235} size={16}>
        {tested ? `Tray: ${built} QAR` : 'Your money tray'}
      </Label>
      {level.mode === 'inverse' && (
        <g transform="translate(240 214)">
          <path d="M0-16v30M-52 14h104" stroke={ink} strokeWidth="5" />
          <path
            d="M-52 14l-16 18h32zM52 14l-16 18h32z"
            fill="#c98a3d"
            stroke={ink}
            strokeWidth="2"
          />
          <Label x={-52} y={-2} size={15}>
            {String(setup.missing)}
          </Label>
        </g>
      )}
    </>
  );
}
