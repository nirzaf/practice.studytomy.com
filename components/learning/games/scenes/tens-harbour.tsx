import { Label, ink, list, wasTested, type SceneProps } from '../scene-kit';

function Seal({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="0" rx="34" ry="20" fill="#8aa5b5" />
      <circle cx="28" cy="-14" r="16" fill="#a8bfcc" />
      <circle cx="33" cy="-18" r="3" fill={ink} />
      <ellipse cx="40" cy="-9" rx="6" ry="4" fill="#5b7180" />
      <path d="M-30 4l-22 10 20 6z" fill="#718b9b" />
      <path d="M-4 16q10 12 26 8-8-12-26-8z" fill="#718b9b" />
      <Label x={-5} y={6} size={15}>
        Noor
      </Label>
    </g>
  );
}

function Crates({ tens, ones }: { tens: number; ones: number }) {
  return (
    <g>
      <Label x={150} y={34} size={16}>
        {`Ten-crates: ${tens}`}
      </Label>
      {list(tens).map((i) => (
        <g
          key={i}
          transform={`translate(${52 + (i % 5) * 44} ${52 + Math.floor(i / 5) * 52})`}
        >
          <rect
            width="38"
            height="44"
            rx="4"
            fill="#c98a3d"
            stroke="#7a4a16"
            strokeWidth="3"
          />
          <path d="M0 11h38M0 22h38M0 33h38" stroke="#7a4a16" strokeWidth="2" />
          <Label x={19} y={29} size={16} fill="#fff">
            10
          </Label>
        </g>
      ))}
      <Label x={365} y={34} size={16}>
        {`One-crates: ${ones}`}
      </Label>
      {list(Math.min(ones, 30)).map((i) => (
        <rect
          key={i}
          x={292 + (i % 6) * 27}
          y={48 + Math.floor(i / 6) * 27}
          width="22"
          height="22"
          rx="3"
          fill="#f2c14e"
          stroke="#8a6210"
          strokeWidth="2"
        />
      ))}
    </g>
  );
}

function Boat({
  x,
  number,
  chosen,
  onClick,
}: {
  x: number;
  number: number;
  chosen: boolean;
  onClick: () => void;
}) {
  return (
    <g>
      <path
        d={`M${x - 80} 150h160l-24 42H${x - 52}z`}
        fill={chosen ? '#b54708' : '#2f6f8f'}
        stroke={ink}
        strokeWidth="3"
      />
      <rect
        x={x - 46}
        y="104"
        width="92"
        height="46"
        rx="6"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
      <Label x={x} y={136} size={26}>
        {String(number)}
      </Label>
      <path d={`M${x} 104V64`} stroke={ink} strokeWidth="4" />
      <path d={`M${x} 64l34 14-34 12z`} fill="#e2574c" />
      {chosen && (
        <Label x={x} y={220} size={16}>
          Your pick
        </Label>
      )}
      <rect
        className="ls-game-touch"
        x={x - 84}
        y="56"
        width="168"
        height="140"
        fill="transparent"
        onClick={onClick}
      />
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);
  const sea = (
    <>
      <rect width="480" height="260" fill="#d9f0f7" />
      <circle cx="438" cy="36" r="20" fill="#ffc933" />
      <rect y="196" width="480" height="64" fill="#3d8fb5" />
      <path
        d="M0 210q30-12 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0"
        fill="none"
        stroke="#bfe6f2"
        strokeWidth="4"
      />
    </>
  );
  if (level.mode === 'compare') {
    return (
      <>
        {sea}
        <Boat
          x={125}
          number={Number(level.goal.left)}
          chosen={setup.bigger === 'left'}
          onClick={() => onSet('bigger', 'left')}
        />
        <Boat
          x={355}
          number={Number(level.goal.right)}
          chosen={setup.bigger === 'right'}
          onClick={() => onSet('bigger', 'right')}
        />
        <Label x={240} y={34} size={17}>
          {`Built: ${setup.tens} tens, ${setup.ones} ones`}
        </Label>
        <Seal x={240} y={232} />
      </>
    );
  }
  if (level.mode === 'line') {
    const pos = Number(setup.position);
    const near = Number(setup.nearest);
    const px = 40 + pos * 4;
    const nx = 40 + near * 4;
    return (
      <>
        {sea}
        <rect
          x="24"
          y="128"
          width="432"
          height="18"
          fill="#a9743f"
          stroke="#6b4423"
          strokeWidth="3"
        />
        {list(11).map((i) => (
          <g key={i}>
            <path d={`M${40 + i * 40} 128v-18`} stroke={ink} strokeWidth="3" />
            <Label x={40 + i * 40} y={172} size={15}>
              {String(i * 10)}
            </Label>
          </g>
        ))}
        <g transform={`translate(${nx} 128)`}>
          <path d="M0 0V-52" stroke="#b54708" strokeWidth="4" />
          <path d="M0-52l30 10-30 10z" fill="#e2574c" />
          <Label x={0} y={-62} size={15}>
            {`Flag ${near}`}
          </Label>
        </g>
        <g transform={`translate(${px} 104)`}>
          <circle r="17" fill="#f2c14e" stroke={ink} strokeWidth="3" />
          <path d="M-17 0h34" stroke="#e2574c" strokeWidth="6" />
          <Label x={0} y={-26} size={16}>
            {String(pos)}
          </Label>
        </g>
        <Seal x={70} y={222} />
        <Label x={300} y={238} size={16} fill="#fff">
          {tested ? 'Check the buoy and flag' : 'Jetty line 0 to 100'}
        </Label>
      </>
    );
  }
  const total = Number(setup.tens) * 10 + Number(setup.ones);
  return (
    <>
      <rect width="480" height="260" fill="#e8f4f8" />
      <rect y="202" width="480" height="58" fill="#3d8fb5" />
      <rect y="188" width="480" height="16" fill="#a9743f" />
      <Crates tens={Number(setup.tens)} ones={Number(setup.ones)} />
      <rect
        x="158"
        y="196"
        width="164"
        height="42"
        rx="8"
        fill="#fff"
        stroke={ink}
        strokeWidth="3"
      />
      <Label x={240} y={224} size={18}>
        {tested ? `You built ${total}` : `Target ${level.goal.target}`}
      </Label>
      <Seal x={72} y={224} />
    </>
  );
}
