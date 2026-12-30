import { useId } from 'react';
import {
  convoy,
  dispatchCue,
  dispatchLimit,
  pulseAt,
  signed,
  yardResult,
} from '@/lib/games/coupling-yard';
import { Label, list, type ModelProps, type SceneProps } from '../scene-kit';
import { bench, clamp, grip, Inspect, useTrial } from './physics-kit';

const ink = '#132b40',
  sea = '#33dfcc',
  amber = '#ffcf62',
  ice = '#e2faff';

function Case({
  x,
  mass,
  blue = false,
}: {
  x: number;
  mass: number;
  blue?: boolean;
}) {
  return (
    <g transform={`translate(${x} 92)`}>
      <rect x="-35" width="70" y="-8" height="8" fill="#071c30" rx="3" />
      <rect
        x="-31"
        width="62"
        y="-33"
        height="29"
        rx="6"
        fill={blue ? '#167289' : '#ba541e'}
        stroke={ink}
        strokeWidth="2"
      />
      <rect
        x="-28"
        width="56"
        y="-31"
        height="6"
        rx="3"
        fill={blue ? sea : amber}
      />
      <path d="M-21 -28V-5M21 -28V-5" stroke="#0a2338" strokeWidth="5" />
      <rect x="-19" y="-26" width="38" height="19" rx="4" fill={ink} />
      <Label x={0} y={-12} size={14} fill="#ffffff">{`${mass} kg`}</Label>
      {[-22, 22].map((a) => (
        <g key={a}>
          <circle cx={a} cy="0" r="6.5" fill="#07182b" />
          <circle cx={a} cy="0" r="3.5" fill="#d2a363" />
        </g>
      ))}
    </g>
  );
}

function ArrowBar({
  x,
  y,
  dx,
  color,
}: {
  x: number;
  y: number;
  dx: number;
  color: string;
}) {
  if (Math.abs(dx) < 1) return <circle cx={x} cy={y} r="4" fill={color} />;
  return (
    <path
      transform={`translate(${x} ${y}) scale(${Math.sign(dx)} 1)`}
      fill={color}
      d={`M0 -3H${Math.abs(dx) - 7}v-4l8 7-8 7v-4H0Z`}
    />
  );
}

function MapStrip({ west, x }: { west: boolean; x: number }) {
  return (
    <g transform={`translate(${x} 2)`}>
      <path
        d="M0 2L33 6L70 1L105 6V40L70 36L33 41L0 37Z"
        fill="#ffe4a0"
        stroke="#d48b45"
        strokeWidth="2"
      />
      <path d="M33 6V41M70 1V36" stroke="#cf9856" />
      {west ? (
        <>
          <path d="M2 30L16 9L28 27L42 12L63 35" fill="#c68745" />
          <path
            d="M5 33Q35 38 45 22T100 13"
            stroke="#4a2b30"
            fill="none"
            strokeWidth="3"
            strokeDasharray="3 4"
          />
        </>
      ) : (
        <>
          <path
            d="M4 32Q50 26 43 15T104 23"
            stroke="#127c99"
            fill="none"
            strokeWidth="8"
          />
          {list(9).map((i) => (
            <path
              key={i}
              d={`M${52 + i * 5} 8l-5 12`}
              stroke="#b4eff7"
              strokeWidth="1.5"
            />
          ))}
        </>
      )}
      <path d="M32 20L45 29M35 15L49 24" stroke="#54362a" strokeWidth="2" />
    </g>
  );
}

function Rail({ props, progress }: { props: SceneProps; progress: number }) {
  const { setup: s, level: l, inspection, outcome, comparison } = props;
  const g = l.goal;
  const tested = outcome !== 'none',
    locked = !!dispatchLimit(l, s) && tested;
  const step = tested ? inspection?.step : undefined;
  let x = 210,
    y = 0,
    velocity = 0,
    speed2 = 0,
    latched = false;
  if (l.mode === 'join') {
    const c = convoy(l, s);
    const r = locked ? 0 : step === undefined ? progress * 2 : step;
    const time = r <= 1 ? c.contact * r : c.contact + (r - 1) * 1.2;
    const pos = c.at(time);
    const track = (n: number) => 120 + n * 20;
    const pan = clamp(track(pos.left), 93, 387) - track(pos.left);
    x = track(pos.left) + pan - 35;
    y = track(pos.right) + pan + 35;
    latched = r >= 1;
    velocity = latched ? c.w : c.a;
    speed2 = latched ? c.w : -c.b;
  } else if (l.mode === 'pulse') {
    const t = Number(s.t),
      m = Number(g.m),
      u = Number(g.u),
      F = Number(s.F);
    const time = locked
      ? 0
      : step === undefined
        ? progress * (t + 1)
        : step === 0
          ? 0
          : step === 1
            ? t
            : t + 1;
    const point = pulseAt(m, u, F, t, time);
    const far = pulseAt(m, u, F, t, t + 1).x;
    const turn = F !== 0 ? pulseAt(m, u, F, t, clamp((-m * u) / F, 0, t)).x : 0;
    x = 240 + (point.x * 145) / Math.max(5, Math.abs(far), Math.abs(turn));
    velocity = point.v;
  } else {
    velocity = Number(s.v);
    x = 240 + (locked ? 0 : progress) * velocity * 25;
  }
  const done = outcome === 'solved' && latched && progress >= 0.98;
  return (
    <>
      <circle cx="403" cy="18" r="34" fill="#fcc66c" opacity=".25" />
      <circle cx="403" cy="18" r="20" fill="#ffd889" />
      <path
        d="M0 61L50 29L78 50L113 26L160 74L232 40L275 61L342 25L385 53L428 34L480 61V99H0Z"
        fill="#265979"
      />
      <path
        d="M0 79L88 55L145 82L202 57L300 83Q370 50 480 73V105H0Z"
        fill="#1c425a"
      />
      {list(4).map((i) => (
        <g key={i} transform={`translate(${10 + i * 149} 0)`}>
          <path
            d="M0 100V10H16L0 28"
            stroke={ink}
            strokeWidth="4"
            fill="none"
          />
          <path
            d="M0 11Q76 30 149 11"
            fill="none"
            stroke={ink}
            strokeWidth="1.5"
          />
        </g>
      ))}
      <path d="M0 102H480" stroke="#80b7c9" strokeWidth="8" />
      {list(24).map((i) => (
        <path
          key={i}
          d={`M${i * 20} 104l-5 7`}
          stroke="#50788a"
          strokeWidth="5"
        />
      ))}
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${240 + d * 190} 0)`}>
          <rect x="-37" y="3" rx="5" width="74" height="23" fill={ink} />
          <Label x={0} y={20} size={14} fill={ice}>
            {d === 1 ? 'East +' : '− West'}
          </Label>
        </g>
      ))}
      <Case x={x} mass={Number(g.m ?? s.m ?? g.M)} />
      {l.mode === 'join' && <Case x={y} mass={Number(g.N)} blue />}
      {(!done || step !== undefined) && (
        <>
          <ArrowBar
            x={x}
            y={48}
            dx={clamp(velocity * 13, -76, 76)}
            color={amber}
          />
          {y !== 0 && <ArrowBar x={y} y={40} dx={speed2 * 13} color={sea} />}
        </>
      )}
      {l.stage === 2 && (
        <g transform="translate(231 4)">
          <path
            d="M0 0v14h22V0M0 14v7h22v-7"
            stroke={ink}
            strokeWidth="3"
            fill="none"
          />
          {[5, 17].map((cx) => (
            <circle
              key={cx}
              cx={cx}
              cy="17"
              r="5"
              fill={amber}
              stroke={ink}
              strokeWidth="2"
            />
          ))}
        </g>
      )}
      {latched && (
        <g>
          <rect
            x={x + 27}
            y={72}
            width="16"
            height="12"
            rx="3"
            fill="#fed05b"
            stroke={ink}
          />
          {list(7).map((i) => (
            <circle
              key={i}
              cx={x + 35 + (i - 3) * 6}
              cy={63 - Math.sin(i * 0.5) * 18}
              r="2"
              fill={amber}
              opacity={clamp(1 - (progress - 0.5) * 3, 0, 1)}
            />
          ))}
        </g>
      )}
      {done && l.stage >= 7 && (
        <>
          <MapStrip x={comparison ? 247 : 187} west={s.a < s.b} />
          {comparison && (
            <MapStrip x={126} west={comparison.a < comparison.b} />
          )}
        </>
      )}
      {locked && (
        <g>
          <path d="M305 98V54H218" stroke={ink} fill="none" strokeWidth="8" />
          <path
            d="M305 54H218"
            stroke="#ffaf53"
            strokeWidth="6"
            strokeDasharray="11 7"
          />
          <Label x={238} y={36} fill={ice}>
            {'HOLD'}
          </Label>
        </g>
      )}
    </>
  );
}

function LoadBoard({ props }: { props: SceneProps }) {
  const { setup: s, level: l, supported, outcome, onSet } = props;
  const v = Number(s.v),
    m = Number(s.m);
  const tested = outcome !== 'none' && !dispatchLimit(l, s);
  const order = Number(l.goal.p);
  return (
    <>
      <Label x={91} y={137} fill={ice} size={15}>
        {'Load · kg'}
      </Label>
      {list(5).map((i) => (
        <g
          key={i}
          className="ls-game-touch"
          onClick={
            props.outcome === 'solved' || props.readOnly
              ? undefined
              : () => onSet('m', i + 1)
          }
        >
          <rect
            x={15 + i * 31}
            y="150"
            width="29"
            height="48"
            rx="5"
            fill={i < m ? amber : '#36566d'}
            stroke={l.goal.odd && i * 2 === m - 1 ? sea : ink}
            strokeWidth="3"
          />
          <Label x={29 + i * 31} y={180} fill={i < m ? ink : ice}>
            {String(i + 1)}
          </Label>
        </g>
      ))}
      <Label
        x={326}
        y={137}
        size={15}
        fill={ice}
      >{`Velocity ${signed(v)} m/s`}</Label>
      {list(11).map((i) => (
        <line
          key={i}
          x1={206 + i * 24}
          x2={206 + i * 24}
          y1="150"
          y2="187"
          stroke={
            i === 5 || (l.goal.speedLimit && Math.abs(i - 5) === 3)
              ? ice
              : '#45677a'
          }
          strokeWidth="2"
        />
      ))}
      <ArrowBar x={326} y={168} dx={v * 24} color={sea} />
      {[-5, 0, 5].map((i) => (
        <Label key={i} x={326 + i * 24} y={205} size={15} fill={ice}>
          {signed(i)}
        </Label>
      ))}
      <rect
        x="183"
        y="141"
        width="290"
        height="74"
        fill="transparent"
        {...grip(props, (x) =>
          onSet('v', clamp(Math.round((x - 326) / 24), -5, 5)),
        )}
      />
      {supported || props.inspection?.inspect || outcome === 'solved' ? (
        <>
          {list(Math.abs(order)).map((i) => (
            <rect
              key={i}
              x={236 + 8 * (i - Math.abs(order) / 2)}
              y="217"
              width="7"
              height="6"
              fill={i % 2 ? ice : sea}
            />
          ))}
          {list(m).map((i) => (
            <ArrowBar
              key={i}
              x={240 + (i - m / 2) * v * 8}
              y={232}
              dx={v * 8}
              color={i % 2 ? amber : sea}
            />
          ))}
          <Label x={240} y={255} size={14} fill={ice}>
            {tested
              ? `Scanner ${signed(m * v)} kg m/s`
              : `Order ${signed(order)} kg m/s`}
          </Label>
        </>
      ) : (
        <Label x={240} y={239} fill={amber}>
          {tested
            ? `Scanner ${signed(m * v)} kg m/s`
            : `Order ${signed(Number(l.goal.p))} kg m/s`}
        </Label>
      )}
    </>
  );
}

function PulseGrid({
  props,
  x,
  F,
  t,
  suffix = '',
  color,
  baseline = 179,
}: {
  props: SceneProps;
  x: number;
  F: number;
  t: number;
  suffix?: string;
  color: string;
  baseline?: number;
}) {
  const end = x + 37 * t,
    top = baseline - 8 * F;
  return (
    <g>
      {(!props.level.id.endsWith('-l7') ||
        props.supported ||
        props.inspection?.inspect) && (
        <>
          {list(13).map((i) => (
            <path
              key={i}
              d={`M${x} ${baseline - 48 + i * 8}h148`}
              stroke="#32556b"
            />
          ))}
          {list(5).map((i) => (
            <path
              key={i}
              d={`M${x + i * 37} ${baseline - 48}v96`}
              stroke="#32556b"
            />
          ))}
        </>
      )}
      <path
        d={`M${x} ${baseline - 50}v100M${x} ${baseline}h152`}
        stroke={ice}
        fill="none"
        strokeWidth="2"
      />
      <rect
        x={x}
        y={Math.min(top, baseline)}
        width={37 * t}
        height={Math.abs(F) * 8}
        fill={color}
        opacity=".4"
      />
      <path
        d={`M${x} ${baseline}V${top}H${end}V${baseline}`}
        fill="none"
        stroke={color}
        strokeWidth="3"
      />
      <circle cx={x + 16} cy={top} r="6" fill={color} />
      <circle cx={end} cy={baseline} r="6" fill={color} />
      {props.inspection?.inspect && (
        <g>
          <Label x={x - 15} y={baseline - 42} size={13} fill={ice}>
            {'+6'}
          </Label>
          <Label x={x - 15} y={baseline + 48} size={13} fill={ice}>
            {'−6'}
          </Label>
          <Label x={x + 160} y={baseline + 16} size={13} fill={ice}>
            {'4s'}
          </Label>
        </g>
      )}
      <rect
        x={x - 19}
        y={baseline - 53}
        width="54"
        height="108"
        fill="transparent"
        {...grip(props, (_, y) =>
          props.onSet(
            'F' + suffix,
            clamp(Math.round((baseline - y) / 8), -6, 6),
          ),
        )}
      />
      <rect
        x={x + 35}
        y={baseline - 53}
        width="130"
        height="108"
        fill="transparent"
        {...grip(props, (px) =>
          props.onSet('t' + suffix, clamp(Math.round((px - x) / 37), 1, 4)),
        )}
      />
      <Label
        x={x + 75}
        y={baseline + 68}
        size={15}
        fill={color}
      >{`${signed(F)} N × ${t} s`}</Label>
    </g>
  );
}

function Trace({ props, progress }: { props: SceneProps; progress: number }) {
  const { level: l, setup: s, supported, inspection } = props;
  const g = l.goal;
  const twins = l.mode === 'twins',
    x = twins ? 63 : 250,
    y = twins ? 82 : 192;
  const t = Number(s.t),
    m = Number(g.m),
    u = Number(g.u),
    F = Number(s.F);
  const t2 = Number(s.t2 ?? s.t),
    F2 = Number(s.F2 ?? s.F);
  const p0 = m * u;
  const size = twins ? 350 : 192,
    height = twins ? 45 : 36;
  const dx = size / (1 + Math.max(t, t2));
  const dy =
    height /
    Math.max(
      8,
      Math.abs(p0),
      Math.abs(p0 + F * t),
      Math.abs(p0 + F2 * t2),
      Math.abs(m * Number(g.v)),
    );
  const time =
    inspection?.step === undefined
      ? progress * (Math.max(t, t2) + 1)
      : inspection.step === 0
        ? 0
        : inspection.step === 1
          ? Math.max(t, t2)
          : Math.max(t, t2) + 1;
  const shown = props.outcome !== 'none' && !dispatchLimit(l, s);
  const plot = (f: number, seconds: number, color: string) => (
    <path
      d={`M${x} ${y - p0 * dy}l${Math.min(time, seconds) * dx} ${-f * Math.min(time, seconds) * dy}H${x + time * dx}`}
      fill="none"
      stroke={color}
      strokeWidth="3.5"
      strokeLinecap="round"
    />
  );
  return (
    <>
      <Label x={x + size / 2} y={twins ? 21 : 135} fill={ice} size={15}>
        {'Momentum · kg m/s'}
      </Label>
      <path
        d={`M${x} ${y - height}v${height * 2}M${x} ${y}h${size}`}
        stroke="#8cabbc"
        fill="none"
        strokeWidth="2"
      />
      <Label x={x - 12} y={y + 5} size={13} fill={ice}>
        {'0'}
      </Label>
      <circle cx={x} cy={y - p0 * dy} r="4" fill={sea} />
      {shown && (
        <>
          {plot(F, t, sea)}
          {twins && plot(F2, t2, amber)}
        </>
      )}
      {(supported || inspection?.inspect) && (
        <>
          <path
            d={`M${x + size - 8} ${y - p0 * dy}V${y - Number(g.v) * m * dy}h-12`}
            fill="none"
            stroke={amber}
            strokeDasharray="4 2"
            strokeWidth="3"
          />
          {[p0, m * Number(g.v)].map((p, i) => (
            <Label
              key={i}
              x={x + size + 7}
              y={y - p * dy + 4}
              anchor="start"
              fill={amber}
              size={13}
            >
              {signed(p)}
            </Label>
          ))}
        </>
      )}
      {!twins && (
        <Label x={x + size / 2} y={247} size={15} fill={amber}>
          {shown ? `Δp ${signed(F * t)} N s` : `Start ${signed(p0)} kg m/s`}
        </Label>
      )}
    </>
  );
}

function JoinBoard({ props }: { props: SceneProps }) {
  const c = convoy(props.level, props.setup);
  const { onSet, inspection, supported, level } = props;
  const test = props.outcome !== 'none' && !dispatchLimit(level, props.setup);
  const factor = inspection?.inspect ? 6 : 29;
  const unit = inspection?.inspect ? 'kg m/s' : 'm/s';
  return (
    <>
      <Label
        x={119}
        y={139}
        fill={amber}
      >{`${signed(inspection?.inspect ? c.east : c.a)} ${unit}`}</Label>
      <Label
        x={361}
        y={139}
        fill={sea}
      >{`${signed(inspection?.inspect ? c.west : -c.b)} ${unit}`}</Label>
      <ArrowBar
        x={32}
        y={164}
        dx={c.a * factor * (inspection?.inspect ? c.M : 1)}
        color={amber}
      />
      <ArrowBar
        x={448}
        y={164}
        dx={-c.b * factor * (inspection?.inspect ? c.N : 1)}
        color={sea}
      />
      <rect
        x="18"
        y="119"
        width="204"
        height="76"
        fill="transparent"
        {...grip(props, (x) =>
          onSet(
            'a',
            clamp(
              Math.round((x - 32) / (factor * (inspection?.inspect ? c.M : 1))),
              1,
              5,
            ),
          ),
        )}
      />
      <rect
        x="258"
        y="119"
        width="204"
        height="76"
        fill="transparent"
        {...grip(props, (x) =>
          onSet(
            'b',
            clamp(
              Math.round(
                (448 - x) / (factor * (inspection?.inspect ? c.N : 1)),
              ),
              1,
              5,
            ),
          ),
        )}
      />
      {supported && level.goal.closing === 6 ? (
        <>
          {list(6).map((i) => (
            <rect
              key={i}
              x={138 + 34 * i}
              y="186"
              width="32"
              height="14"
              rx="3"
              fill={i < c.a ? amber : sea}
            />
          ))}
          <ArrowBar x={240} y={213} dx={26 * (c.a - c.b)} color={ice} />
        </>
      ) : supported || inspection?.inspect ? (
        <>
          <ArrowBar
            x={240 - c.east * 6}
            y={190}
            dx={c.east * 12}
            color={amber}
          />
          <ArrowBar x={240 + c.east * 6} y={201} dx={c.west * 12} color={sea} />
          <ArrowBar
            x={240 - c.east * 6}
            y={214}
            dx={c.total * 12}
            color={ice}
          />
        </>
      ) : (
        <Label x={240} y={204} fill={ice}>
          {test
            ? `Total ${signed(c.total)} kg m/s`
            : '12 m between contact faces'}
        </Label>
      )}
      <Label x={240} y={241} fill={ice}>
        {test
          ? `Latch · ${signed(c.w)} m/s after ${Number(c.contact.toFixed(2))} s`
          : `Closing speed ${c.a + c.b} m/s`}
      </Label>
    </>
  );
}

export function Scene(props: SceneProps) {
  const { level: l, setup: s } = props;
  const id = useId();
  const progress = useTrial(props, 1650);
  const twins = l.mode === 'twins';
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#377a98" />
          <stop offset=".39" stopColor="#edbd81" />
          <stop offset=".4" stopColor={ink} />
        </linearGradient>
      </defs>
      <rect width="480" height="260" fill={twins ? ink : `url(#${id})`} />
      {!twins && <Rail props={props} progress={progress} />}
      {l.mode === 'load' ? (
        <LoadBoard props={props} />
      ) : l.mode === 'join' ? (
        <JoinBoard props={props} />
      ) : (
        <>
          <PulseGrid
            props={props}
            x={40}
            color={sea}
            F={Number(s.F)}
            t={Number(s.t)}
          />
          {twins && (
            <PulseGrid
              props={props}
              x={288}
              color={amber}
              F={Number(s.F2)}
              t={Number(s.t2)}
              suffix="2"
            />
          )}
          <Trace props={props} progress={progress} />
        </>
      )}
    </>
  );
}

export function Tools(props: SceneProps) {
  const {
    level: l,
    setup: s,
    outcome,
    inspection,
    onInspect,
    readOnly,
  } = props;
  const tested = outcome !== 'none',
    pulse = l.mode === 'pulse' || l.mode === 'twins';
  const labels = pulse
    ? ['Start', 'Switch off', 'Coast']
    : ['Before', 'Contact', 'After'];
  return (
    <>
      {!readOnly && (
        <Inspect
          props={props}
          label={inspection?.inspect ? 'Track' : 'Graphs'}
        />
      )}
      {!readOnly &&
        tested &&
        l.mode !== 'load' &&
        !dispatchLimit(l, s) &&
        labels.map((label, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={(inspection?.step ?? 2) === i}
            onClick={() => onInspect?.('step', i)}
          >
            {label}
          </button>
        ))}
      {inspection?.inspect && (
        <p>
          {pulse
            ? 'Signed area = force × time = change in momentum. Drag the left grip for force and the right edge for time.'
            : l.mode === 'load'
              ? 'Momentum = mass × signed velocity. Each block adds one more equal arrow.'
              : 'Momentum bars use the same scale. The catches stay locked. No horizontal impulse enters the pair.'}
        </p>
      )}
      {tested && <p>{yardResult(l, s)}</p>}
      {outcome === 'solved' && <p>{dispatchCue(l, s)[0]}</p>}
    </>
  );
}

export function model({ level: l, setup: s, outcome }: ModelProps) {
  const { solids, box, disc, rod, ring, cone } = bench();
  const joined = l.mode === 'join',
    tested = outcome !== 'none' && !dispatchLimit(l, s);
  const g = l.goal;
  const brass = '#da9552',
    metal = { metal: true };
  box(0, 0.02, 0, 4.8, 0.22, 2.25, ink);
  box(0, 0.145, 0, 4.7, 0.06, 2.17, '#386079');
  for (const z of [-0.34, 0.34])
    box(0, 0.245, z, 4.72, 0.06, 0.075, '#95bdcf', metal);
  for (let i = 0; i < 19; i++)
    box(-2.16 + i * 0.24, 0.195, 0, 0.13, 0.07, 1, '#50343a');
  for (const d of [-1, 1]) {
    for (const z of [-0.53, 0.53]) {
      box(2.11 * d, 0.65, z, 0.095, 0.96, 0.095, brass, metal);
      box(2.11 * d, 0.83, z, 0.11, 0.15, 0.11, '#fff5ca', { glow: 0.4 });
    }
    box(2.11 * d, 1.15, 0, 0.23, 0.15, 1.28, ink);
    box(2.11 * d, 1.24, 0, 0.26, 0.04, 1.34, d > 0 ? sea : amber, {
      glow: 0.4,
    });
  }
  for (let i = 0; i < 7; i++) {
    const h = 0.38 + Math.sin(i * 1.8) * 0.18;
    disc(-2 + i * 0.65, 0.19 + h / 2, -0.89, 0.78, h, 0.38, '#3a6871', {
      sides: 6,
      taper: 0.05,
    });
  }
  function wagon(x: number, m: number, blue = false) {
    box(x, 0.47, 0, 0.8, 0.15, 0.65, ink);
    for (const d of [-1, 1]) {
      for (const z of [-0.34, 0.34]) {
        disc(x + 0.24 * d, 0.376, z, 0.22, 0.07, 0.22, '#152335', {
          turn: [0, 90],
          metal: true,
        });
        disc(x + 0.24 * d, 0.376, z * 1.14, 0.1, 0.04, 0.1, brass, {
          turn: [0, 90],
          metal: true,
        });
      }
      ring(x + d * 0.27, 0.74, 0, 0.44, 0.04, 0.44, '#ffc26b', {
        turn: [0, 0, 90],
        metal: true,
      });
    }
    disc(x, 0.74, 0, 0.405, 0.74, 0.405, blue ? '#008198' : '#d86226', {
      turn: [0, 0, 90],
      metal: true,
    });
    for (let i = 0; i < m; i++)
      box(
        x + (i - (m - 1) / 2) * 0.115,
        0.967,
        0,
        0.095,
        0.08,
        0.18,
        blue ? sea : amber,
      );
  }
  function velocity(x: number, v: number, color: string) {
    if (v === 0) return;
    const dx = clamp(v * 0.16, -0.95, 0.95);
    rod(x, 1.16, x + dx, 1.16, 0, 0.039, color, 0.25);
    cone(x + dx, 1.16, 0, 0.13, 0.14, 0.13, color, {
      turn: [0, 0, -90 * Math.sign(v)],
      glow: 0.22,
    });
  }
  if (joined) {
    const c = convoy(l, s);
    const centre = clamp((c.point - 6) * 0.15 + c.w * 0.28, -1.04, 1.04);
    wagon(tested ? centre - 0.4 : -1.26, c.M);
    wagon(tested ? centre + 0.4 : 1.26, c.N, true);
    if (!tested) {
      velocity(-1.26, c.a, amber);
      velocity(1.26, -c.b, sea);
    } else velocity(centre, c.w, ice);
    if (tested) {
      box(centre, 0.58, 0, 0.17, 0.1, 0.34, brass, metal);
      box(centre, 0.2, 0.79, 1.45, 0.026, 0.48, '#fbe9b8');
      for (let i = 0; i < 12; i++)
        box(
          centre - 0.65 + i * 0.116,
          0.226,
          0.79 + 0.13 * Math.sin(i * 0.65),
          c.w > 0 ? 0.14 : 0.065,
          0.016,
          c.w > 0 ? 0.075 : 0.05,
          c.w > 0 ? '#188ac0' : '#7b452b',
          { turn: [-32 * Math.cos(i * 0.65), 0] },
        );
    }
  } else {
    const v =
      l.mode === 'load'
        ? Number(s.v)
        : pulseAt(
            Number(g.m),
            Number(g.u),
            Number(s.F),
            Number(s.t),
            Number(s.t) + 1,
          ).v;
    const x0 = tested ? clamp(v * 0.21, -1.49, 1.49) : 0;
    wagon(x0, Number(s.m ?? g.m));
    velocity(x0, tested || l.mode === 'load' ? v : Number(g.u), amber);
    if (l.mode !== 'load') {
      for (const k of l.mode === 'twins' ? ['', '2'] : ['']) {
        const F = Number(s['F' + k]);
        const t = Number(s['t' + k]);
        const x = k ? 0.12 : -1.6;
        rod(x, 0.72, x + 1.35, 0.72, -0.63, 0.02, ice);
        box(x + t * 0.3, 0.72, -0.63, 0.028, 0.13, 0.03, k ? amber : sea);
        if (F)
          box(
            x + t * 0.15,
            0.72 + F * 0.04,
            -0.63,
            t * 0.3,
            Math.abs(F) * 0.08,
            0.04,
            k ? amber : sea,
            { clear: 0.26, glow: 0.16 },
          );
      }
    }
  }
  return {
    solids,
    lighting: 'stage' as const,
    sky: '#112d52',
    horizon: '#ecb677',
    distance: 5.24,
    focus: [0, 0.33, 0] as const,
    lamps: [
      { at: [-1.8, 1.5, 0.65] as const, color: amber, power: 3 },
      { at: [1.8, 1.5, 0.65] as const, color: sea, power: 3 },
    ],
  };
}

/** The paper travels into the drum slots. Keep both drawings legible in the still. */
export function Opening() {
  const id = useId();
  return (
    <>
      <style>{`@media (prefers-reduced-motion: no-preference) {
      @keyframes yard-retract {0%,18% {transform:translateX(82px)} 75% {transform:translateX(-4px)} 100% {transform:translateX(0)}}
      @keyframes yard-unwind {0%,18% {transform:rotate(0deg)} 100% {transform:rotate(-320deg)}}
      .yard-map-end{animation:yard-retract 1.6s cubic-bezier(.5,0,.22,1) both}
      .yard-ratchet{animation:yard-unwind 1.5s cubic-bezier(.5,0,.22,1) both}
    }`}</style>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#235576" />
          <stop offset=".57" stopColor="#ffb26d" />
          <stop offset="1" stopColor="#fa7e50" />
        </linearGradient>
        <linearGradient id={id + 'drum'}>
          <stop stopColor="#122536" stopOpacity=".72" />
          <stop offset=".4" stopColor="#ffefbf" stopOpacity=".24" />
          <stop offset=".68" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#122536" stopOpacity=".62" />
        </linearGradient>
        <clipPath id={id + 'slot'}>
          <rect x="90" y="38" width="151" height="108" />
        </clipPath>
      </defs>
      <rect width="480" height="180" fill={`url(#${id})`} />
      <circle cx="240" cy="50" r="46" fill="#ffbe69" opacity=".23" />
      <circle cx="240" cy="50" r="32" fill="#ffe8a4" />
      <path
        d="M0 114L40 59L91 82L144 47L222 108L287 62L301 75L345 37L420 94L460 53L480 75V148H0Z"
        fill="#376580"
      />
      <path
        d="M0 126L62 107L88 121L172 91L272 128L349 102L424 109L480 81V180H0Z"
        fill="#1d4155"
      />
      <path
        d="M0 14Q102 38 168 18Q240 35 312 18Q397 38 480 14"
        stroke={ink}
        fill="none"
        strokeWidth="2"
      />
      <rect y="153" width="480" height="27" fill="#0e293d" />
      {list(23).map((i) => (
        <path
          key={i}
          d={`M${i * 22} 161l-5 13`}
          stroke="#335065"
          strokeWidth="9"
        />
      ))}
      <path d="M0 158H480M0 175H480" stroke="#83bac1" strokeWidth="4" />
      {[false, true].map((east) => (
        <g
          key={String(east)}
          transform={east ? 'translate(480 0) scale(-1 1)' : undefined}
        >
          <path
            d="M166 136V14h-29l29 25"
            fill="none"
            stroke={ink}
            strokeWidth="5"
          />
          <path d="M141 14V25" stroke={ink} strokeWidth="3" />
          <circle
            cx="141"
            cy="27"
            r="6"
            fill={amber}
            stroke={ink}
            strokeWidth="2"
          />
          <g clipPath={`url(#${id}slot)`}>
            <g className="yard-map-end">
              <path
                d="M10 53H155L161 57V128L156 132H10Z"
                fill="#ffe9af"
                stroke="#b27032"
                strokeWidth="2"
              />
              {list(6).map((i) => (
                <path
                  key={i}
                  d={`M10 ${60 + i * 13}H156M${22 + 25 * i} 53V132`}
                  stroke="#c99f5f"
                  opacity=".55"
                />
              ))}
              {east ? (
                <>
                  <path
                    d="M18 75Q45 112 77 78T121 90T157 100"
                    fill="none"
                    stroke="#1581a4"
                    strokeWidth="16"
                  />
                  <path
                    d="M20 75Q45 112 77 78T121 90T157 100"
                    fill="none"
                    stroke="#a1f9ed"
                    strokeWidth="3"
                    strokeDasharray="6 3"
                  />
                </>
              ) : (
                <>
                  <path
                    d="M10 112L38 78L69 100L95 65L114 88L137 60L156 102Z"
                    fill="#be773c"
                  />
                  <path
                    d="M17 88Q74 122 97 91T145 116"
                    stroke="#503436"
                    strokeWidth="5"
                    strokeDasharray="5 4"
                    fill="none"
                  />
                </>
              )}
              <path d="M153 54V131" stroke="#cb8849" strokeWidth="4" />
              <circle
                cx="137"
                cy="94"
                r="8"
                fill="#993735"
                stroke="#fff7e1"
                strokeWidth="2"
              />
              <circle cx="137" cy="94" r="3" fill="#ffd474" />
            </g>
          </g>
          <rect
            x="28"
            y="27"
            width="74"
            height="114"
            rx="18"
            fill={east ? '#00869c' : '#d85217'}
            stroke={ink}
            strokeWidth="4"
          />
          <rect
            x="29"
            y="28"
            width="72"
            height="110"
            rx="18"
            fill={`url(#${id}drum)`}
          />
          <path d="M34 46H97M34 125H97" stroke="#ffbc47" strokeWidth="6" />
          <rect x="92" y="51" width="8" height="82" rx="4" fill={ink} />
          <g transform="translate(63 85)">
            <circle r="24" fill={ink} stroke="#fcb957" strokeWidth="3" />
            <g className="yard-ratchet">
              {list(6).map((i) => (
                <path
                  key={i}
                  d="M0-7V-18"
                  transform={`rotate(${60 * i})`}
                  stroke={east ? sea : amber}
                  strokeWidth="6"
                />
              ))}
            </g>
            <circle r="6" fill="#ffc267" />
          </g>
          <rect x="15" y="133" width="105" height="14" rx="5" fill={ink} />
          {[35, 94].map((x) => (
            <g key={x}>
              <circle cx={x} cy="146" r="11" fill="#0a1927" />
              <circle cx={x} cy="146" r="5" fill="#e7964b" />
            </g>
          ))}
        </g>
      ))}
    </>
  );
}
