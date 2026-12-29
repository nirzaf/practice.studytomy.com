import { CREATURES, GROUPS, caught, trays } from '@/lib/games/key-keepers';
import { items } from '@/lib/games/level';
import { Label, ink, list, wasTested, type SceneProps } from '../scene-kit';

function Plant({ flowers }: { flowers?: boolean }) {
  return (
    <g>
      <path d="M0 20V-14" stroke="#3f8a4d" strokeWidth="4" />
      {flowers ? (
        <>
          <path
            d="M0 10q-16-12-20 2 12 6 20-2zM0 4q16-12 20 2-12 6-20-2z"
            fill="#4b9a4f"
          />
          {list(8).map((i) => (
            <ellipse
              key={i}
              cx="0"
              cy="-27"
              rx="4"
              ry="8"
              fill="#fff"
              stroke="#b8c6d0"
              transform={`rotate(${i * 45} 0 -18)`}
            />
          ))}
          <circle cy="-18" r="6" fill="#f2b01e" />
        </>
      ) : (
        [-1, 1].map((side) =>
          list(5).map((i) => (
            <ellipse
              key={`${side}-${i}`}
              cx={side * (10 - i)}
              cy={14 - i * 8}
              rx={11 - i * 1.6}
              ry="3.4"
              fill="#3f8a4d"
              transform={`rotate(${side * -24} ${side * (10 - i)} ${14 - i * 8})`}
            />
          )),
        )
      )}
    </g>
  );
}

/** Draws an animal from the features that the rules use. */
export function CreaturePicture({ id }: { id: string }) {
  const it = CREATURES[id];
  if (it.plant) return <Plant flowers={it.flowers} />;
  const eye = (x: number, y: number) => (
    <circle cx={x} cy={y} r="2.4" fill={ink} />
  );
  if (id === 'trout')
    return (
      <g>
        <path d="M-20 0L-38-13V13z" fill={it.colour} />
        <ellipse rx="26" ry="13" fill={it.colour} />
        <path d="M-4-12L8-22 12-10z" fill="#41708f" />
        {list(5).map((i) => (
          <path
            key={i}
            d={`M${-12 + i * 6}-5q4 5 0 10`}
            fill="none"
            stroke="#33566d"
          />
        ))}
        {eye(17, -3)}
      </g>
    );
  if (id === 'snail')
    return (
      <g>
        <path d="M-30 18H22q14 0 12-16l-6 0q-2 8-12 8H-24z" fill="#d9b98c" />
        <circle
          cx="-6"
          cy="-2"
          r="17"
          fill={it.colour}
          stroke="#6f4c20"
          strokeWidth="2"
        />
        <path
          d="M-6-2m-9 0a9 9 0 1 1 9 9a5 5 0 1 1-3-8"
          fill="none"
          stroke="#6f4c20"
          strokeWidth="2.5"
        />
        <path d="M31 4l4-13M27 4l-1-13" stroke="#a88557" strokeWidth="2.5" />
        {eye(35, -10)}
        {eye(26, -10)}
      </g>
    );
  if (it.legs === 0)
    return (
      <g>
        <path
          d="M-34 12q10-24 20-6t20 0 18-14"
          fill="none"
          stroke={it.colour}
          strokeWidth={it.backbone ? 11 : 8}
          strokeLinecap="round"
        />
        {it.cover === 'scales' && (
          <path
            d="M-34 12q10-24 20-6t20 0 18-14"
            fill="none"
            stroke="#5c451f"
            strokeWidth="4"
            strokeDasharray="3 6"
          />
        )}
        {eye(24, -11)}
        {it.backbone && (
          <path
            d="M29-9l9-2m-4 1l4 3"
            stroke="#a3160f"
            strokeWidth="1.6"
            fill="none"
          />
        )}
      </g>
    );
  const spread = it.legs === 2 ? 5 : 19;
  return (
    <g>
      {list(it.legs).map((i) => {
        const x = -spread + (i * 2 * spread) / (it.legs - 1);
        const splay = it.backbone ? 0 : (x / spread) * 9;
        return (
          <path
            key={i}
            d={`M${x} 6L${x + splay} 24`}
            stroke={it.cover === 'feathers' ? '#d98a2b' : ink}
            strokeWidth="3"
            strokeLinecap="round"
          />
        );
      })}
      {it.cover === 'fur' && !it.wings && (
        <path d="M-22 0q-20-4-18-18 4 10 22 10z" fill={it.colour} />
      )}
      {it.cover === 'scales' && (
        <path d="M-20 4q-18 2-20 12 2-14 18-16z" fill={it.colour} />
      )}
      <ellipse
        rx={it.cover === 'shell' ? 28 : 23}
        ry={it.cover === 'shell' ? 14 : 13}
        fill={it.colour}
        stroke={it.cover === 'shell' ? '#7c2717' : 'none'}
        strokeWidth="3"
      />
      {id === 'bee' && (
        <path d="M-9-12V12M1-13V13M11-11V11" stroke={ink} strokeWidth="4" />
      )}
      {it.cover === 'moist' && (
        <path
          d="M-14-6q8-5 16-4"
          stroke="#fff"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {it.cover === 'scales' && (
        <path
          d="M-14-4h28M-16 2h32"
          stroke="#465f31"
          strokeWidth="2"
          strokeDasharray="3 4"
        />
      )}
      {it.wings && (
        <path
          d={
            it.cover === 'fur'
              ? 'M-6-6L-26-30-14-24-6-32 2-24 14-30z'
              : it.backbone
                ? 'M-12-4q8-18 22-2-8 12-22 2z'
                : 'M-6-10q-16-22 0-22 12 4 6 22zM4-10q2-24 16-18 6 10-12 18z'
          }
          fill={it.backbone ? '#4a3a33' : '#dcecf5'}
          stroke={it.backbone ? 'none' : '#7d9aab'}
        />
      )}
      {it.cover === 'shell' ? (
        <>
          <path
            d="M-26-6q-14-10-6-20 2 8 10 6-2 10-4 14zM26-6q14-10 6-20-2 8-10 6 2 10 4 14z"
            fill={it.colour}
            stroke="#7c2717"
            strokeWidth="2"
          />
          {eye(-6, -5)}
          {eye(6, -5)}
        </>
      ) : (
        <>
          {it.cover === 'fur' && (
            <path d="M15-16l2-12 7 8zM25-19l7-9 1 13z" fill={it.colour} />
          )}
          <circle cx="24" cy="-9" r="10" fill={it.colour} />
          {it.cover === 'feathers' && (
            <path d="M32-12l12 4-12 3z" fill="#e39a2d" />
          )}
          {!it.backbone && it.legs === 6 && (
            <path d="M27-18l5-10M22-18l0-11" stroke={ink} strokeWidth="2" />
          )}
          {eye(27, -11)}
        </>
      )}
    </g>
  );
}
/** A short form of each question, to fit inside the key. */
const short: Readonly<Record<string, string>> = {
  backbone: 'Backbone?',
  feathers: 'Feathers?',
  fur: 'Fur?',
  wings: 'Wings?',
  six: 'Six legs?',
  plant: 'Plant?',
  flowers: 'Flowers?',
  moist: 'Moist skin?',
  shell: 'Hard shell?',
  pretty: 'Pretty?',
};
const asks = (question: unknown) => short[String(question)] ?? 'Question';

const Placed = ({
  id,
  x,
  y,
  size = 1,
  named = false,
}: {
  id: string;
  x: number;
  y: number;
  size?: number;
  named?: boolean;
}) => (
  <g>
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <CreaturePicture id={id} />
    </g>
    {named && (
      <Label x={x} y={y + 58} size={15}>
        {CREATURES[id].name}
      </Label>
    )}
  </g>
);

export function Scene({ level, setup, outcome }: SceneProps) {
  const group = items(level.goal.group);
  const tested = wasTested(outcome);
  if (level.mode === 'label')
    return (
      <>
        <rect width="480" height="260" fill="#f3ecdf" />
        <rect
          x="24"
          y="36"
          width="200"
          height="180"
          rx="12"
          fill="#dcebe1"
          stroke="#7b5b36"
          strokeWidth="8"
        />
        <Placed id={group[0]} x={120} y={128} size={2.1} />
        <rect
          x="250"
          y="56"
          width="206"
          height="140"
          rx="8"
          fill="#fff"
          stroke="#b99f77"
          strokeWidth="3"
        />
        <Label x={353} y={88} size={20}>
          {CREATURES[group[0]].name}
        </Label>
        <path d="M270 102H436" stroke="#b99f77" strokeWidth="2" />
        <Label x={353} y={132}>{`Backbone: ${setup.backbone}`}</Label>
        <Label x={353} y={164}>{`${GROUPS[setup.class]}`}</Label>
        {outcome === 'solved' && (
          <Label x={440} y={76} size={24} fill="#1d6b3a">
            ✓
          </Label>
        )}
      </>
    );
  if (level.mode === 'net') {
    const inNet = tested ? caught(level, setup) : [];
    return (
      <>
        <rect width="480" height="260" fill="#f3ecdf" />
        <rect y="196" width="480" height="64" fill="#cfae82" />
        <Label x={240} y={32}>
          {tested
            ? 'Yellow circles show what the net collected'
            : 'Which animals will the net collect?'}
        </Label>
        {group.map((id, i) => (
          <g key={id}>
            {inNet.includes(id) && (
              <circle
                cx={50 + i * 95}
                cy="126"
                r="42"
                fill="#ffe08a"
                stroke="#8a5b00"
                strokeWidth="4"
                strokeDasharray="7 5"
              />
            )}
            <Placed id={id} x={50 + i * 95} y={128} size={0.9} named />
          </g>
        ))}
      </>
    );
  }
  const opinion = Object.values(setup).includes('pretty');
  const show = tested && !opinion;
  const out = trays(level, setup);
  const wide = 'yes' in setup;
  // Without a question for the Yes group, that side is a single tray.
  const spots = wide ? [62, 180, 300, 418] : [100, 100, 262, 400];
  return (
    <>
      <rect width="480" height="260" fill="#f3ecdf" />
      <path
        d={`M240 78L${wide ? 121 : 100} ${wide ? 122 : 176}M240 78L${wide ? 359 : 331} 122`}
        stroke={ink}
        strokeWidth="3"
      />
      {wide && (
        <path
          d="M121 142L62 176M121 142L180 176"
          stroke={ink}
          strokeWidth="3"
        />
      )}
      <path
        d={`M${wide ? 359 : 331} 142L${spots[2]} 176M${wide ? 359 : 331} 142L${spots[3]} 176`}
        stroke={ink}
        strokeWidth="3"
      />
      {[
        [240, 78, asks(setup.first)],
        ...(wide ? [[121, 132, asks(setup.yes)]] : []),
        [wide ? 359 : 331, 132, asks(setup.no)],
      ].map(([x, y, text], i) => (
        <g key={i}>
          <rect
            x={Number(x) - 52}
            y={Number(y) - 17}
            width="104"
            height="32"
            rx="16"
            fill="#01304c"
          />
          <Label x={Number(x)} y={Number(y) + 5} size={16} fill="#fff">
            {String(text)}
          </Label>
        </g>
      ))}
      <Label x={wide ? 160 : 138} y={98} size={15}>
        Yes
      </Label>
      <Label x={wide ? 320 : 310} y={98} size={15}>
        No
      </Label>
      {spots.map((x, i) =>
        !wide && i === 1 ? null : (
          <g key={i}>
            <rect
              x={x - 55}
              y="178"
              width="110"
              height="74"
              rx="8"
              fill="#fff"
              stroke="#7b5b36"
              strokeWidth="4"
            />
            {show &&
              (wide || i > 1 ? out[i] : [...out[0], ...out[1]]).map(
                (id, n, all) => (
                  <Placed
                    key={id}
                    id={id}
                    x={x + (n - (all.length - 1) / 2) * (92 / all.length)}
                    y={218}
                    size={all.length > 1 ? 0.95 / all.length + 0.08 : 0.95}
                  />
                ),
              )}
          </g>
        ),
      )}
      {!show &&
        group.map((id, i) => (
          <Placed
            key={id}
            id={id}
            x={240 + (i - (group.length - 1) / 2) * 84}
            y={34}
            size={0.72}
          />
        ))}
      {opinion &&
        tested &&
        spots.map((x, i) =>
          !wide && i === 1 ? null : (
            <Label key={i} x={x} y={224} size={26} fill="#a3160f">
              ?
            </Label>
          ),
        )}
    </>
  );
}
