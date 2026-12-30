import { MATERIALS, materialLabel } from '@/lib/games/raincoat-workshop';
import { Label, ink, list, wasTested, type SceneProps } from '../scene-kit';

const colour = (key: unknown) => MATERIALS[String(key)]?.colour ?? '#cccccc';
const absorbent = (key: unknown) => MATERIALS[String(key)]?.absorbent ?? false;

function Duck({
  x,
  y,
  coat,
  lining,
  soggy,
}: {
  x: number;
  y: number;
  coat?: string;
  lining?: string;
  soggy?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse
        cx="0"
        cy="34"
        rx="52"
        ry="34"
        fill="#f7f3e3"
        stroke={ink}
        strokeWidth="3"
      />
      {coat && (
        <path
          d="M-52 30 Q0 -18 52 30 L44 62 Q0 76 -44 62 Z"
          fill={colour(coat)}
          stroke={ink}
          strokeWidth="3"
          opacity={soggy ? 0.65 : 1}
        />
      )}
      {lining && lining !== 'none' && (
        <path
          d="M-44 58 Q0 72 44 58 L40 68 Q0 80 -40 68 Z"
          fill={colour(lining)}
          stroke={ink}
          strokeWidth="2"
        />
      )}
      <circle
        cx="42"
        cy="-8"
        r="26"
        fill="#f7f3e3"
        stroke={ink}
        strokeWidth="3"
      />
      <path
        d="M64 -12 L92 -4 L64 6 Z"
        fill="#f28c28"
        stroke={ink}
        strokeWidth="3"
      />
      <circle cx="48" cy="-14" r="4" fill={ink} />
      <path
        d="M-18 68 L-18 82 M16 68 L16 82"
        stroke="#f28c28"
        strokeWidth="6"
      />
      {soggy &&
        list(5).map((i) => (
          <path
            key={i}
            d={`M${-36 + i * 18} 66 q6 10 0 15 q-6 -5 0 -15z`}
            fill="#2f86bd"
          />
        ))}
    </g>
  );
}

function Shower({
  x,
  tested,
  through,
}: {
  x: number;
  tested: boolean;
  through: boolean;
}) {
  return (
    <g>
      <rect
        x={x - 70}
        y="18"
        width="140"
        height="16"
        rx="8"
        fill="#7b8a94"
        stroke={ink}
        strokeWidth="3"
      />
      <Label x={x} y={14} size={15}>
        Shower tester
      </Label>
      {list(7).map((i) => (
        <path
          key={i}
          d={`M${x - 60 + i * 20} 40 l-6 26`}
          stroke="#2f86bd"
          strokeWidth="4"
          strokeLinecap="round"
          opacity={tested ? 1 : 0.35}
        />
      ))}
      {tested && (
        <Label x={x} y={248} size={16}>
          {through ? 'Water soaks through!' : 'Water runs off — dry!'}
        </Label>
      )}
    </g>
  );
}

function Swatches({
  options,
  chosen,
  onPick,
}: {
  options: string[];
  chosen: string;
  onPick: (value: string) => void;
}) {
  return (
    <g>
      <Label x={408} y={34} size={15}>
        Swatches
      </Label>
      {options.map((key, i) => (
        <g key={key}>
          <rect
            x="352"
            y={44 + i * 50}
            width="112"
            height="42"
            rx="8"
            fill={colour(key)}
            stroke={chosen === key ? '#b54708' : ink}
            strokeWidth={chosen === key ? 5 : 2}
          />
          <Label x={408} y={70 + i * 50} size={15}>
            {materialLabel(key)}
          </Label>
          <rect
            className="ls-game-touch"
            x="352"
            y={44 + i * 50}
            width="112"
            height="42"
            fill="transparent"
            onClick={() => onPick(key)}
          />
        </g>
      ))}
    </g>
  );
}

export function Scene({ level, setup, outcome, onSet }: SceneProps) {
  const tested = wasTested(outcome);
  const bg = (
    <>
      <rect width="480" height="260" fill="#f3e9d2" />
      <rect y="216" width="480" height="44" fill="#c9a876" />
    </>
  );

  if (level.mode === 'test' || level.mode === 'final') {
    const tray = (
      x: number,
      title: string,
      material: unknown,
      amount: number,
      unit: string,
    ) => (
      <g key={title}>
        <Label x={x} y={40} size={17}>
          {title}
        </Label>
        <rect
          x={x - 78}
          y="54"
          width="156"
          height="96"
          rx="10"
          fill="#fff"
          stroke={ink}
          strokeWidth="3"
        />
        <rect
          x={x - 58}
          y="74"
          width="116"
          height="56"
          rx="8"
          fill={colour(material)}
          stroke={ink}
          strokeWidth="3"
          opacity={tested && absorbent(material) ? 0.6 : 1}
        />
        {list(Math.min(8, Math.round(amount / 5))).map((i) => (
          <path
            key={i}
            d={`M${x - 49 + i * 14} 62 q6 10 0 15 q-6 -5 0 -15z`}
            fill="#2f86bd"
          />
        ))}
        <Label x={x} y={170} size={16}>
          {materialLabel(material)}
        </Label>
        <Label x={x} y={194} size={16}>
          {`${amount}${unit}`}
        </Label>
        {tested && (
          <Label x={x} y={218} size={15}>
            {absorbent(material) ? 'Soaked up' : 'Runs off'}
          </Label>
        )}
      </g>
    );
    const unit = String(level.goal.amountUnit ?? ' ml');
    return (
      <>
        {bg}
        {tray(
          128,
          'Tray A',
          level.goal.trayA,
          level.mode === 'final' ? 20 : Number(level.solution.amount),
          unit,
        )}
        {tray(352, 'Tray B', setup.material, Number(setup.amount), unit)}
        {level.mode === 'test' && (
          <Label x={240} y={240} size={16}>
            {`Tray B size: ${setup.size} cm across`}
          </Label>
        )}
        {level.mode === 'final' && (
          <g>
            <path
              d="M190 238 Q240 196 290 238 Q265 224 240 238 Q215 224 190 238Z"
              fill={colour(setup.winner)}
              stroke={ink}
              strokeWidth="3"
            />
            <path d="M240 216 V248" stroke={ink} strokeWidth="5" />
            <Label x={240} y={24} size={15}>
              {`Umbrella: ${materialLabel(setup.winner)}`}
            </Label>
          </g>
        )}
      </>
    );
  }

  const job = String(level.goal.job ?? '');
  const mainMaterial = level.mode === 'improve' ? setup.part1 : setup.material;
  const options = String(
    level.mode === 'improve' ? level.goal.mats1 : level.goal.mats,
  ).split(',');
  const pickKey = level.mode === 'improve' ? 'part1' : 'material';
  const through = absorbent(mainMaterial);

  return (
    <>
      {bg}
      <Swatches
        options={options}
        chosen={String(mainMaterial)}
        onPick={(value) => onSet(pickKey, value)}
      />
      {job === 'window' ? (
        <g>
          <rect
            x="70"
            y="52"
            width="200"
            height="150"
            fill="#8a5a33"
            stroke={ink}
            strokeWidth="4"
          />
          <rect
            x="88"
            y="68"
            width={Math.min(164, Number(setup.size) * 3.4)}
            height="118"
            fill={colour(mainMaterial)}
            stroke={ink}
            strokeWidth="3"
            opacity={mainMaterial === 'glass' ? 0.55 : 1}
          />
          {mainMaterial === 'glass' && (
            <circle cx="130" cy="104" r="20" fill="#ffc933" />
          )}
          <Label x={170} y={232} size={16}>
            {`${materialLabel(mainMaterial)} pane, ${setup.size} cm`}
          </Label>
        </g>
      ) : job === 'bridge plank' ? (
        <g>
          <rect x="20" y="176" width="320" height="52" fill="#7fc4e8" />
          <Label x={180} y={248} size={15}>
            Stream, 80 cm wide
          </Label>
          <rect
            x={180 - Number(setup.size) * 1.5}
            y="158"
            width={Number(setup.size) * 3}
            height="18"
            rx="6"
            fill={colour(mainMaterial)}
            stroke={ink}
            strokeWidth="3"
            transform={
              tested && mainMaterial !== 'wood' && mainMaterial !== 'metal'
                ? 'rotate(4 180 166)'
                : undefined
            }
          />
          <Duck
            x={180}
            y={74}
            soggy={
              tested && mainMaterial !== 'wood' && mainMaterial !== 'metal'
            }
          />
          <Label x={180} y={44} size={16}>
            {`${materialLabel(mainMaterial)} plank, ${setup.size} cm`}
          </Label>
        </g>
      ) : job === 'shelter' ? (
        <g>
          <Shower x={170} tested={tested} through={through} />
          {list(Number(setup.qty)).map((i) => (
            <rect
              key={i}
              x={70 + i * 68}
              y="92"
              width="64"
              height="16"
              rx="6"
              fill={colour(mainMaterial)}
              stroke={ink}
              strokeWidth="3"
            />
          ))}
          <rect
            x="86"
            y="108"
            width="14"
            height="86"
            fill={colour(setup.part2)}
            stroke={ink}
            strokeWidth="3"
          />
          <rect
            x="240"
            y="108"
            width="14"
            height="86"
            fill={colour(setup.part2)}
            stroke={ink}
            strokeWidth="3"
          />
          <Duck x={170} y={126} soggy={tested && through} />
          <Label x={170} y={222} size={15}>
            {`${setup.qty} panels, ${materialLabel(setup.part2)} supports`}
          </Label>
        </g>
      ) : job === 'umbrella' ? (
        <g>
          <Shower x={170} tested={tested} through={through} />
          <path
            d="M60 128 Q170 48 280 128 Q225 104 170 128 Q115 104 60 128Z"
            fill={colour(mainMaterial)}
            stroke={ink}
            strokeWidth="4"
            opacity={tested && through ? 0.65 : 1}
          />
          <path
            d="M170 88 V196"
            stroke={colour(setup.part2)}
            strokeWidth="10"
          />
          <Duck x={170} y={140} soggy={tested && through} />
        </g>
      ) : (
        <g>
          <Shower x={170} tested={tested} through={through} />
          <Duck
            x={170}
            y={118}
            coat={String(mainMaterial)}
            lining={level.mode === 'improve' ? String(setup.part2) : undefined}
            soggy={tested && through}
          />
          <Label x={170} y={222} size={16}>
            {level.mode === 'improve'
              ? `${materialLabel(mainMaterial)} outside, ${materialLabel(setup.part2)} lining`
              : `${materialLabel(mainMaterial)} ${job}, ${setup.size} cm`}
          </Label>
        </g>
      )}
    </>
  );
}
