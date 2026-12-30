import { useTomyVoice } from '../../../guide/tomy-voice';
import { useId, type PointerEvent } from 'react';
import {
  add,
  address,
  cables,
  cardAt,
  route,
  routeStamp,
  stops,
  type Point,
} from '@/lib/games/sideways-city';
import type { Model3D, Solid } from '@/lib/three-d/model';
import { Label, list, type ModelProps, type SceneProps } from '../scene-kit';

const sea = '#075466',
  wine = '#9b3028',
  brass = '#ecad45',
  cream = '#ffedba';
const branch = '#135c50';
const span = (...points: Point[]) =>
  Math.max(8, ...points.flatMap((p) => p.map(Math.abs)));
const scaled = (p: Point, k: number): Point => [k * p[0], k * p[1]];

function plan({ level, setup, outcome, inspection }: SceneProps) {
  const path = route(level, setup),
    { survey, sliding, origin, drift, corner, end, cornerU, cornerV } = path;
  const tested = outcome !== 'none',
    plaza = level.mode === 'plaza';
  const steps = survey
    ? [origin, end]
    : [
        origin,
        ...(sliding && level.goal.t === 2 ? [add(origin, drift)] : []),
        plaza ? cornerU : corner,
        end,
      ];
  const frame = Math.min(
    inspection?.frame ?? steps.length - 1,
    steps.length - 1,
  );
  const extent =
    !tested || inspection?.reset
      ? 8
      : span(...steps.slice(1), ...(plaza ? [cornerV] : []));
  return { ...path, steps, plaza, frame, tested, extent };
}

/** A cast bell with an engraved, direction-dependent relief. */
function Belfry({
  gold,
  sail,
  open,
}: {
  gold: string;
  sail: boolean;
  open: boolean;
}) {
  return (
    <g transform="translate(365 76)">
      <path
        d="M-86 60V-41H86V60M-92-42H92M-84-4L-51-42M84-4L51-42"
        stroke="#4a2631"
        strokeWidth="11"
        fill="none"
      />
      <path
        d="M-94-47H94M-87-37V62M81-37V62"
        stroke="#d88149"
        strokeWidth="3"
        fill="none"
      />
      {[-80, 80].map((x) => (
        <g key={x} transform={'translate(' + x + ' -42)'}>
          <circle r="4" fill={brass} />
          <path d="M-12-8H12L0-24Z" fill={wine} />
          <path d="M0-22V-30" stroke={cream} strokeWidth="2" />
        </g>
      ))}
      <g className={open ? 'city-peal' : undefined}>
        <path
          d="M-10-22V-44H10V-22"
          stroke={brass}
          strokeWidth="6"
          fill="none"
        />
        <circle cy="56" r="10" fill="#6f2c1f" stroke={brass} strokeWidth="3" />
        <path
          d="M-49 47C-24 22-47-24 0-30C47-24 24 22 49 47Q0 58-49 47"
          fill={gold}
          stroke="#74351d"
          strokeWidth="2.5"
        />
        <path
          d="M-26-14Q0-9 26-14M-34 33Q0 39 34 33M-40 41Q0 47 40 41"
          stroke="#7a411d"
          strokeWidth="3"
          fill="none"
        />
        <path
          d="M-16-9Q-24-3-24 28"
          stroke="#fff4a8"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
        {open ? (
          sail ? (
            <path
              d="M-18 22 2-8V22ZM6-4 21 20 6 22ZM-20 25H21L12 31H-13Z"
              fill={sea}
              stroke={cream}
            />
          ) : (
            <path
              d="M-12 29 9-8M-7 22Q-19 11-11 3Q-4 8-7 22M-5 19Q6 4 19 11Q11 23-5 19M2 6Q-10 0 0-8Q7-3 2 6"
              stroke="#523a19"
              strokeWidth="2"
              fill={branch}
            />
          )
        ) : (
          <path
            d="M-14 10 0-5 14 10 0 25ZM-6 10 0 17 6 10 0 3Z"
            fill="#a95a2c"
            fillRule="evenodd"
          />
        )}
      </g>
      {open &&
        list(12).map((i) => (
          <path
            key={i}
            className="city-dust"
            style={{ animationDelay: (i % 4) * 85 + 'ms' }}
            transform={
              'translate(' +
              (i % 2 ? 1 : -1) * (48 + (i % 3) * 8) +
              ' ' +
              (i * 8 - 38) +
              ')'
            }
            d="m0-4 2 4-2 4-2-4Z"
            fill={cream}
          />
        ))}
    </g>
  );
}

export function Scene(props: SceneProps) {
  const {
    level,
    setup: s,
    misconception,
    supported,
    comparison,
    onSet,
    outcome,
    readOnly,
    runs,
  } = props;
  const {
    origin,
    end,
    goal,
    corner,
    cornerU,
    cornerV,
    drift,
    steps,
    middle,
    sliding,
    survey,
    tested,
    plaza,
    extent,
    frame,
  } = plan(props);
  const id = useId(),
    unit = 95 / extent,
    pos = ([x, y]: Point) => [126 + x * unit, 130 - y * unit] as const;
  const xy = (p: Point) => pos(p).join(','),
    moved = scaled(drift, +(level.goal.t ?? 1));
  const solved = outcome === 'solved',
    editable = !readOnly && !solved,
    junction = level.mode === 'junction';
  const double = solved && (plaza || !!comparison),
    sail = s.order === 'V';
  const landmark =
    level.stage === 8
      ? sail
        ? 'Fruit stalls'
        : 'Pottery lane'
      : sail
        ? 'Woven sail'
        : 'Cinnamon branch';
  const pin = (e: PointerEvent<SVGRectElement>) => {
    const matrix = e.currentTarget.getScreenCTM();
    if (!matrix || !editable) return;
    const cursor = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      matrix.inverse(),
    );
    const tile: Point = [
      Math.round((cursor.x - 126) / unit),
      Math.round((130 - cursor.y) / unit),
    ];
    if (survey) {
      const delta = add(tile, origin, -1);
      onSet('x', Math.min(6, Math.max(-6, delta[0])));
      onSet('y', Math.min(6, Math.max(-6, delta[1])));
    } else if (junction) {
      const key = stops.find(
        (k) => address(cardAt(level.goal, k)) === address(tile),
      );
      if (key) onSet('card', key);
    }
  };
  const stroke = (a: Point, b: Point, c: string, dash?: string) => (
    <path
      d={'M' + xy(a) + 'L' + xy(b)}
      fill="none"
      stroke={c}
      strokeWidth="3.3"
      strokeLinecap="round"
      strokeDasharray={dash}
    />
  );
  // A correction can retrace the drift exactly, and a stop card may be at
  // the very midpoint of a leg. Reserve the pins before placing the badges.
  const occupied: Point[] = [
    ...steps.map(pos),
    pos(goal),
    [116, 139],
    ...(junction ? stops.map((k) => pos(cardAt(level.goal, k))) : []),
    ...(plaza ? [pos(cornerV)] : []),
  ];
  const badges =
    tested && !survey
      ? steps.slice(1).map((b, i) => {
          const a = steps[i];
          const [x, y] = pos(add(a, add(b, a, -1), 0.5));
          const [dx, dy] = add(b, a, -1);
          const angle = Math.atan2(dx, dy);
          for (const r of [13, 20, 27, 34]) {
            for (const turn of [0, 4, 1, -1, 3, -3, 2, -2]) {
              const direction = angle + (turn * Math.PI) / 4;
              const px = x + r * Math.cos(direction),
                py = y + r * Math.sin(direction);
              if (px < 35 || px > 219 || py < 37 || py > 222) continue;
              if (
                occupied.some(([cx, cy]) => Math.hypot(cx - px, cy - py) < 16)
              )
                continue;
              occupied.push([px, py]);
              return { x, y, px, py };
            }
          }
          // Original-grid mode deliberately crops points outside the eight tiles.
          return null;
        })
      : [];
  const g = pos(goal),
    z = pos(origin);
  const gap =
    survey && tested ? Math.sqrt(+s.cable) - Math.hypot(+s.x, +s.y) : 0;
  const showGoal = !plaza && (!middle || tested);
  const motif = solved && level.stage >= 7 && junction;
  return (
    <g>
      <defs>
        <linearGradient id={id + 'sky'} x2="0" y2="1">
          <stop stopColor={sea} />
          <stop offset=".55" stopColor="#e3b875" />
          <stop offset="1" stopColor="#833932" />
        </linearGradient>
        <linearGradient id={id + 'gold'}>
          <stop stopColor="#ad5e24" />
          <stop offset=".35" stopColor="#ffe29a" />
          <stop offset=".65" stopColor="#eb9b39" />
          <stop offset="1" stopColor="#82381a" />
        </linearGradient>
        <pattern
          id={id + 'p'}
          patternUnits="userSpaceOnUse"
          x={126 - unit / 2}
          y={130 - unit / 2}
          width={unit * 2}
          height={unit * 2}
        >
          <rect width={unit * 2} height={unit * 2} fill="#f8dfa2" />
          <path
            d={
              'M0 0h' +
              unit +
              'v' +
              unit +
              'H0ZM' +
              unit +
              ' ' +
              unit +
              'h' +
              unit +
              'v' +
              unit +
              'H' +
              unit +
              'Z'
            }
            fill="#eac482"
          />
          <path
            d={
              'M0 0H' +
              unit * 2 +
              'V' +
              unit * 2 +
              'H0ZM0 ' +
              unit +
              'h' +
              unit * 2 +
              'M' +
              unit +
              ' 0v' +
              unit * 2
            }
            fill="none"
            stroke="#fff0ca"
            strokeWidth="1"
          />
        </pattern>
        <clipPath id={id + 'map'}>
          <rect x="8" y="12" width="236" height="236" rx="6" />
        </clipPath>
      </defs>
      <g className="city-skyline">
        <rect width="480" height="260" fill={'url(#' + id + 'sky)'} />
        <circle cx="403" cy="74" r="54" fill="#ffdb8c" />
        <path d="M212 107Q263 62 326 111T486 69V260H212Z" fill="#426c68" />
        {list(11).map((i) => (
          <g
            key={i}
            transform={
              'translate(' +
              (232 + i * 24) +
              ' ' +
              (113 + ((i * i * 13) % 31)) +
              ')'
            }
          >
            <path
              d="M0 0H26V75H0Z"
              fill={['#d28d51', '#ecb669', '#a34c3b'][i % 3]}
            />
            <path d="M-4 2Q7-3 13-18Q17-3 30 2Z" fill="#6b3130" />
            <path d="M-4 2H30" stroke={brass} strokeWidth="2" />
            <path d="M6 27V14a6 6 0 0 1 12 0V27Z" fill="#273f44" />
          </g>
        ))}
        <Belfry gold={'url(#' + id + 'gold)'} open={motif} sail={sail} />
        <rect
          x="253"
          y="158"
          width="219"
          height="94"
          rx="10"
          fill="#153e47"
          stroke={brass}
          strokeWidth="2"
        />
        <Label x={362} y={181} fill={cream} size={16}>
          {motif
            ? landmark
            : solved
              ? routeStamp(level) + ' · stamped'
              : survey
                ? 'Cable rack'
                : sliding
                  ? 'Drive wheels'
                  : plaza
                    ? 'Fountain plaza'
                    : 'Street order'}
        </Label>
        {survey ? (
          <g>
            {list(5).map((i) => (
              <ellipse
                key={i}
                cx={295 + i * 6}
                cy={215}
                rx="15"
                ry="23"
                fill="none"
                stroke={i % 2 ? brass : cream}
                strokeWidth="3"
              />
            ))}
            <path
              d="M311 192Q336 191 342 215T366 225"
              stroke={brass}
              strokeWidth="3"
              fill="none"
            />
            <Label x={404} y={221} fill="white" size={22}>
              {cables[s.cable as keyof typeof cables]}
            </Label>
          </g>
        ) : (
          ['U', 'V'].map((letter, i) => {
            const leg = sail ? 1 - i : i,
              value = +(leg ? s.b : s.a);
            return (
              <g
                key={letter}
                transform={'translate(' + (308 + i * 109) + ' 216)'}
              >
                <circle
                  r="25"
                  fill={leg ? '#914333' : '#17636a'}
                  stroke={cream}
                  strokeWidth="3"
                />
                <circle
                  r="19"
                  fill="none"
                  stroke={brass}
                  strokeWidth="5"
                  strokeDasharray="3 7"
                  transform={'rotate(' + value * 22 + ')'}
                />
                <Label x={0} y={6} size={15} fill="#fff">
                  {(leg ? 'V' : 'U') + value}
                </Label>
              </g>
            );
          })
        )}
      </g>
      <g className="city-plan">
        <g clipPath={'url(#' + id + 'map)'}>
          <rect
            key={String(runs) + String(tested)}
            x="-300"
            y="-300"
            width="850"
            height="850"
            fill={'url(#' + id + 'p)'}
            className={tested && (sliding || solved) ? 'city-slide' : undefined}
            style={
              {
                '--street-x':
                  (sliding ? -moved[0] : sail ? 2 : -2) * unit + 'px',
                '--street-y': moved[1] * unit + 'px',
              } as React.CSSProperties
            }
          />
          <path d="M8 130H244M126 12V248" stroke="#614722" strokeWidth="1.4" />
          {tested && (misconception === 'x' || misconception === 'y') && (
            <path
              d={misconception === 'x' ? 'M8 130H244' : 'M126 12V248'}
              stroke={wine}
              strokeWidth="2.8"
              strokeDasharray="6 2"
            />
          )}
          {/* The rulers stay outside the route, even if a stop lies on an axis. */}
          <path d="M8 12H26V232H244V248H8Z" fill="#fff2d2" />
          {list(9).map((i) => {
            const n = (i - 4) * Math.ceil(extent / 4);
            if (Math.abs(n) > extent) return null;
            const x = 126 + n * unit,
              y = 130 - n * unit;
            return (
              <g key={n}>
                <path
                  d={'M' + x + ' 228v6M25 ' + y + 'h5'}
                  stroke="#614722"
                  strokeWidth="1.5"
                />
                <Label x={x} y={243} size={9}>
                  {String(n)}
                </Label>
                <Label x={18} y={y + 3} size={9}>
                  {String(n)}
                </Label>
              </g>
            );
          })}
          <path d="M126 14l-4 9h8ZM241 130l-9-4v8Z" fill="#614722" />
          <Label x={138} y={24} size={11}>
            N
          </Label>
          <Label x={235} y={121} size={11}>
            E
          </Label>
          <Label x={116} y={143} size={10}>
            O
          </Label>
          {showGoal &&
            [10, 7].map((r) => (
              <circle
                key={r}
                cx={g[0]}
                cy={g[1]}
                r={r}
                stroke={branch}
                strokeWidth="2.5"
                fill="none"
              />
            ))}
          {middle && (
            <g transform={'translate(' + xy(middle) + ')'}>
              <path d="M0-8 8 0 0 8-8 0Z" fill={wine} />
              <Label x={0} y={4} size={10} fill="white">
                M
              </Label>
            </g>
          )}
          {survey && (level.stage === 2 || supported) && (
            <polyline
              points={[origin, [goal[0], origin[1]] as Point, goal]
                .map(xy)
                .join(' ')}
              fill="none"
              stroke={wine}
              strokeWidth="1.8"
              strokeDasharray="3 3"
            />
          )}
          {double && (
            <>
              <polygon
                points={[origin, cornerU, end, cornerV].map(xy).join(' ')}
                fill={branch}
                fillOpacity=".22"
                stroke={sea}
                strokeDasharray="4 3"
                strokeWidth="2"
              />
              {stroke(origin, end, wine)}
            </>
          )}
          {plaza &&
            (['u', 'v'] as const).map((k) => (
              <circle
                key={k}
                cx={pos([+s[k + 'x'], 0])[0]}
                cy={pos([0, +s[k + 'y']])[1]}
                r="6"
                fill={k === 'u' ? sea : wine}
                stroke="white"
                strokeWidth="2"
              />
            ))}
          {plaza && tested && !solved
            ? misconception === 'zero'
              ? null
              : stroke(
                  origin,
                  misconception === 'pinV' ? cornerV : cornerU,
                  sea,
                )
            : (tested || survey) &&
              steps.slice(1).map((b, i) => (
                <g key={i} opacity={i >= frame && tested ? 0.24 : 1}>
                  {stroke(
                    steps[i],
                    b,
                    i % 2 ? wine : sea,
                    tested
                      ? i && address(b) === address(steps[i - 1])
                        ? '5 3'
                        : undefined
                      : '4 4',
                  )}
                </g>
              ))}
          {badges.map(
            (p, i) =>
              p &&
              !(plaza && !solved) && (
                <g key={i} opacity={i >= frame ? 0.24 : 1}>
                  <line
                    x1={p.x}
                    y1={p.y}
                    x2={p.px}
                    y2={p.py}
                    stroke={i % 2 ? wine : sea}
                    strokeWidth="1.4"
                  />
                  <circle
                    cx={p.px}
                    cy={p.py}
                    r="6.5"
                    fill={i % 2 ? wine : sea}
                    stroke={cream}
                  />
                  <Label x={p.px} y={p.py + 3.4} size={10} fill="white">
                    {String(i + 1)}
                  </Label>
                </g>
              ),
          )}
          {survey && gap !== 0 && (
            <path
              d={
                'M' +
                xy(origin) +
                (gap > 0
                  ? 'q-12 31 5 14T' + xy(end)
                  : 'L' +
                    xy(
                      add(
                        origin,
                        scaled(
                          [+s.x, +s.y],
                          Math.sqrt(+s.cable) / Math.hypot(+s.x, +s.y),
                        ),
                      ),
                    ))
              }
              fill="none"
              stroke={wine}
              strokeWidth="2.6"
            />
          )}
          {junction &&
            stops.map((k) => (
              <g
                key={k}
                transform={'translate(' + xy(cardAt(level.goal, k)) + ')'}
              >
                <circle
                  r="6.5"
                  fill={
                    level.goal.closed === k ? wine : k === s.card ? sea : cream
                  }
                  stroke={sea}
                  strokeWidth={k === s.card ? 2 : 1}
                />
                <Label
                  x={0}
                  y={3.3}
                  size={9}
                  fill={level.goal.closed === k || k === s.card ? 'white' : sea}
                >
                  {k}
                </Label>
              </g>
            ))}
          <path
            d="M-6 0H6M0-6V6"
            transform={'translate(' + z.join(',') + ')'}
            stroke={wine}
            strokeWidth="4"
          />
          {tested || survey ? (
            <circle
              cx={pos(steps[frame])[0]}
              cy={pos(steps[frame])[1]}
              r="5.5"
              fill={tested ? brass : 'none'}
              stroke={sea}
              strokeWidth="2.5"
              strokeDasharray={tested ? undefined : '3 2'}
            />
          ) : null}
          {tested && !survey && !plaza && (
            <circle
              cx={pos(corner)[0]}
              cy={pos(corner)[1]}
              r="8"
              stroke={wine}
              strokeWidth="1.6"
              fill="none"
            />
          )}
        </g>
        <rect
          x="8"
          y="12"
          width="236"
          height="236"
          rx="6"
          fill="transparent"
          stroke="#663821"
          strokeWidth="3"
          style={
            editable && (survey || junction)
              ? { touchAction: 'none', cursor: 'crosshair' }
              : undefined
          }
          onPointerDown={(e) => {
            if (survey && editable)
              e.currentTarget.setPointerCapture(e.pointerId);
            pin(e);
          }}
          onPointerMove={(e) => {
            if (
              survey &&
              e.currentTarget.hasPointerCapture(e.pointerId) &&
              e.buttons
            )
              pin(e);
          }}
        />
      </g>
    </g>
  );
}
export function Tools(props: SceneProps) {
  const { level, setup, comparison, onSet, onInspect, readOnly, outcome } =
    props;
  const {
    tested,
    steps,
    survey,
    sliding,
    middle,
    goal,
    frame,
    plaza,
    cornerV,
    cornerU,
    u,
    v,
    extent,
  } = plan(props);
  const editable = !readOnly && outcome !== 'solved';
  const { say, stop, speaking, loading } = useTomyVoice(false);
  const labels = steps.map((_, i) =>
    !i
      ? 'Start'
      : i === steps.length - 1
        ? 'Endpoint'
        : sliding
          ? 'Drift ' + i
          : 'First stop',
  );
  const path =
    steps.map((p, i) => labels[i] + ' ' + address(p)).join(' → ') +
    '. ' +
    (middle ? 'Target ' + address(goal) + '. ' : '') +
    (outcome === 'solved' ? routeStamp(level) + ' stamp.' : 'Check the route.');
  return (
    <>
      {survey && editable && (
        <p>
          Tap the map or drag the pin from the red cross. East is right. North
          is up.
        </p>
      )}
      {level.mode === 'junction' && editable && (
        <button
          type="button"
          onClick={() => onSet('order', setup.order === 'U' ? 'V' : 'U')}
        >
          Swap legs
        </button>
      )}
      {sliding && (
        <details>
          <summary>Inspect roller arrows</summary>
          <p>
            U adds {address(scaled(u, +setup.a))}. V adds{' '}
            {address(scaled(v, +setup.b))}. They act together after the drift.
          </p>
        </details>
      )}
      {tested && (
        <>
          <p aria-live={readOnly ? undefined : 'polite'}>{path}</p>
          {!readOnly && (
            <button
              type="button"
              onClick={() =>
                speaking || loading
                  ? stop()
                  : say([
                      path
                        .replaceAll(' → ', '. ')
                        .replaceAll(
                          /\((-?[\d.]+), (-?[\d.]+)\)/g,
                          'east $1, north $2',
                        ),
                    ])
              }
            >
              {speaking || loading ? 'Stop path' : 'Hear the path'}
            </button>
          )}
          {outcome === 'solved' && (comparison || plaza) && (
            <p>
              U first stops at {address(cornerU)}. V first stops at{' '}
              {address(cornerV)}. Both finish at{' '}
              {address(steps[steps.length - 1])}.
            </p>
          )}
          {onInspect && (
            <>
              <button
                type="button"
                disabled={!frame}
                onClick={() => onInspect('frame', frame - 1)}
              >
                Back
              </button>
              <span aria-live="polite">
                {labels[frame]} {address(steps[frame])}
              </span>
              <button
                type="button"
                disabled={frame === steps.length - 1}
                onClick={() => onInspect('frame', frame + 1)}
              >
                Step
              </button>
              {(extent > 8 || !!props.inspection?.reset) && (
                <button
                  type="button"
                  onClick={() => onInspect('reset', extent === 8 ? 0 : 1)}
                >
                  {extent === 8 ? 'Fit route' : 'Original grid'}
                </button>
              )}
            </>
          )}
        </>
      )}
    </>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const { origin, corner, goal, end, survey, middle } = route(level, setup);
  const tested = outcome !== 'none';
  const extent = tested ? span(corner, end) : 8,
    unit = 1.8 / extent;
  const solids: Solid[] = [
    {
      shape: 'box',
      at: [0, -0.14, 0],
      size: [4.05, 0.24, 4.05],
      color: '#8c3a24',
    },
  ];
  for (let i = -8; i <= 8; i++) {
    const k = i * 0.225;
    solids.push({
      shape: 'box',
      at: [k, -0.01, 0],
      size: [0.225, 0.04, 3.84],
      color: i % 2 ? '#e2ad66' : '#efc57d',
    });
  }
  for (let i = -extent; i <= extent; i++)
    for (const across of [true, false]) {
      const k = unit * i;
      solids.push({
        shape: 'box',
        at: across ? [k, 0.011, 0] : [0, 0.012, k],
        size: across ? [0.022, 0.003, 3.82] : [3.82, 0.003, 0.022],
        color: i ? '#ffda96' : sea,
      });
    }
  function line([x, y]: Point, [a, b]: Point, color: string) {
    const length = Math.hypot(a - x, b - y);
    if (length)
      solids.push({
        shape: 'box',
        at: [((a + x) * unit) / 2, 0.05, (-(y + b) * unit) / 2],
        size: [length * unit, 0.036, 0.054],
        turn: [(Math.atan2(b - y, a - x) * 180) / Math.PI, 0],
        color,
      });
  }
  if (tested && !survey) {
    line(origin, corner, sea);
    line(corner, end, wine);
  }
  if (survey) line(origin, end, sea);
  if (level.mode !== 'plaza' && (!middle || tested))
    for (const width of [0.27, 0.4])
      solids.push({
        shape: 'torus',
        at: [goal[0] * unit, 0.06, -goal[1] * unit],
        size: [width, 0.034, width],
        color: branch,
      });
  const [x, y] = scaled(tested ? end : origin, unit);
  for (const [h, width, height, taper] of [
    [0.23, 0.5, 0.08, 1],
    [0.4, 0.42, 0.32, 0.72],
    [0.58, 0.31, 0.07, 0.5],
    [0.65, 0.1, 0.1, 1],
  ]) {
    solids.push({
      shape: 'cylinder',
      at: [x, h, -y],
      size: [width, height, width],
      taper,
      color: brass,
      metal: true,
    });
  }
  solids.push(
    {
      shape: 'sphere',
      at: [x, 0.15, -y],
      size: [0.14, 0.14, 0.14],
      color: wine,
    },
    {
      shape: 'torus',
      at: [x, 0.38, -y],
      size: [0.397, 0.036, 0.397],
      color: setup.order === 'V' ? sea : wine,
    },
  );
  for (const i of [-1, 1]) {
    for (const k of [-1, 1])
      solids.push({
        shape: 'cylinder',
        at: [i * 1.62 + k * 0.21, 0.27, -1.91],
        size: [0.07, 0.55, 0.07],
        color: wine,
      });
    solids.push({
      shape: 'cone',
      sides: 4,
      at: [i * 1.62, 0.65, -1.91],
      size: [0.98, 0.35, 0.98],
      turn: [45, 0],
      color: i === 1 ? wine : sea,
    });
  }
  return {
    solids,
    focus: [0, 0.15, 0],
    distance: 6.7,
    sky: '#6ab4c8',
    horizon: '#f7db9a',
    lighting: 'day',
    sun: [-3, 6, -2],
  };
}
export function Opening() {
  const id = useId();
  return (
    <>
      <defs>
        <linearGradient id={id + 'sunrise'} x2="0" y2="1">
          <stop stopColor="#15455b" />
          <stop offset=".55" stopColor="#ee9658" />
          <stop offset="1" stopColor="#f6c67c" />
        </linearGradient>
        <linearGradient id={id + 'bronze'}>
          <stop stopColor="#9e4c27" />
          <stop offset=".33" stopColor="#ffe5a0" />
          <stop offset=".75" stopColor="#cf8537" />
          <stop offset="1" stopColor="#8a3417" />
        </linearGradient>
        <pattern
          id={id + 'stones'}
          width="60"
          height="30"
          patternUnits="userSpaceOnUse"
        >
          <rect width="60" height="30" fill="#d2834a" />
          <path d="M0 0H30V30H0Z" fill="#f0b45c" />
          <path d="M0 0H60M30 0V30M0 0V30" stroke="#fff1b7" />
          <path d="M11 15 15 11 19 15 15 19Z" fill="#713234" />
        </pattern>
      </defs>
      <rect width="480" height="180" fill={'url(#' + id + 'sunrise)'} />
      <circle cx="106" cy="62" r="39" fill="#feebae" />
      <path
        d="M0 60 43 36 103 84 158 53 231 98 316 48 383 70 431 39 480 65V150H0Z"
        fill="#316a6b"
      />
      {list(17).map((i) => (
        <g
          key={i}
          transform={'translate(' + i * 29 + ' ' + (63 + ((i * 13) % 34)) + ')'}
        >
          <path d="M0 0H30V65H0Z" fill={i % 2 ? '#ffd688' : '#e7a765'} />
          <path d="M-6 3Q10-3 15-18Q19-3 35 3L34 6H-5" fill="#873833" />
          <path d="M7 39V21a8 8 0 0 1 16 0V39Z" fill="#3c3941" />
          <path d="M0 44H30M1 9V45" stroke={cream} strokeWidth="2" />
        </g>
      ))}
      <rect y="119" width="480" height="7" fill="#8b3e2c" />
      <rect
        className="city-slide"
        style={
          { '--street-x': '-60px', '--street-y': '0px' } as React.CSSProperties
        }
        x="-75"
        y="126"
        width="650"
        height="55"
        fill={'url(#' + id + 'stones)'}
      />
      <path d="M0 150H480M240 123V180" stroke={sea} strokeWidth="2" />
      {list(17).map((i) => (
        <path
          key={i}
          d={'M' + i * 30 + ' 145v10'}
          stroke={sea}
          strokeWidth="2"
        />
      ))}
      <ellipse cx="240" cy="148" rx="58" ry="7" fill="#542517" opacity=".4" />
      <g transform="translate(-125 6)">
        <Belfry gold={'url(#' + id + 'bronze)'} open={false} sail={false} />
      </g>
      <path
        d="M0 8Q87 61 180 22M300 22Q398 61 480 8"
        fill="none"
        stroke="#f6dfa4"
        strokeWidth="2"
      />
      {list(6).flatMap((i) =>
        [1, -1].map((sign) => (
          <path
            key={i + ':' + sign}
            d="M-7 0H7L0 16Z"
            transform={
              'translate(' +
              (240 + sign * (76 + i * 29)) +
              ' ' +
              (28 + 9 * Math.sin(0.83 * i)) +
              ')'
            }
            fill={i % 2 ? cream : '#ec704c'}
          />
        )),
      )}
    </>
  );
}
