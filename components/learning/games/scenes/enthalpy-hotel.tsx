import { stackPanels } from './chemistry-panels';
import type { Model3D, Solid } from '@/lib/three-d/model';
import {
  Label,
  list,
  wasTested,
  type SceneProps,
  type ModelProps,
} from '../scene-kit';
import { ball3, box3, disc3, useSvgId, Tab } from './grade7-kit';
import { stick, type V3 } from './grade7-props';
import {
  itinerary,
  signed,
  landing,
  stateName,
  wings,
} from '@/lib/games/enthalpy-hotel';
import type { Level, Setup } from '@/lib/games/types';
import type { CSSProperties, MouseEvent } from 'react';

const navy = '#19263e',
  gold = '#ffcc76',
  paper = '#fff1ca',
  mint = '#79f3cb',
  coral = '#ff947e';
type Ticket = ReturnType<typeof itinerary>['first'];
function Paper({
  card,
  y,
  flip,
  cancel,
  top,
  active,
}: {
  card: Ticket;
  y: number;
  flip?: () => void;
  cancel: boolean;
  top: boolean;
  active: boolean;
}) {
  const lhs = stateName(card.from, card.amount),
    rhs = stateName(card.to, card.amount);
  return (
    <g
      transform={'translate(243 ' + y + ')'}
      className={flip ? 'ls-game-touch' : undefined}
      onClick={flip}
    >
      <g key={String(card.back)} className="hotel-turn">
        <path
          d="M0 0H221V34a8 8 0 0 0 0 16V84H0V50a8 8 0 0 0 0-16Z"
          fill={paper}
          stroke={active ? mint : gold}
          strokeWidth={active ? 4 : 1.3}
        />
        <path
          d="M13 32H207 M160 32V84"
          stroke="#a45939"
          strokeDasharray="3 4"
        />
        <Label x={111} y={21} size={14} fill="#714228">
          {'Print  ' + card.printed + '  ' + signed(card.value) + ' kJ'}
        </Label>
        <Label x={36} y={56} size={19}>
          {lhs}
        </Label>
        <Label x={77} y={56} size={19}>
          →
        </Label>
        <Label x={120} y={56} size={19}>
          {rhs}
        </Label>
        {cancel && (
          <path
            d={top ? 'M100 57L140 42' : 'M16 57L56 42'}
            stroke="#a62642"
            strokeWidth="3"
          />
        )}
        <Label x={77} y={76} size={13} fill="#6c3919">
          {(card.back ? 'Back' : 'On') + '   × ' + card.copies}
        </Label>
        <Label x={190} y={56} size={19} fill="#732d31">
          {signed(card.delta)}
        </Label>
        <Label x={190} y={73} size={13}>
          kJ
        </Label>
      </g>
    </g>
  );
}
function cabin(x: number, y: number) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <path
        d="M0-30V-260M-6-26V-260M6-26V-260"
        stroke="#eed0a4"
        fill="none"
        strokeWidth="1.5"
      />
      <rect
        x="-20"
        y="-13"
        width="40"
        height="31"
        rx="3"
        stroke={gold}
        strokeWidth="2.5"
        fill="#a5573c"
      />
      <path d="M-21-14L-12-22H12L21-14Z" fill={gold} />
      <path
        d="M-13 13V-4a13 11 0 0 1 26 0V13Z"
        fill="#ffe899"
        stroke={navy}
        strokeWidth="1.5"
      />
      <path d="M0-15V14M-14-2H14M-22 18H22" stroke="#874733" strokeWidth="2" />
      <circle cy="-25" r="4" fill={navy} stroke={gold} strokeWidth="2" />
      <path d="M-16 0L0-5 16 0 0 5Z" fill={navy} />
    </g>
  );
}

function observations(l: Level, s: Setup) {
  if (l.mode === 'design') return wings(s);
  const r = itinerary(l, s);
  return [[0, r.intermediate, ...(r.second ? [r.final] : [])]];
}
function Atrium({
  cellar,
  solved,
  id,
}: {
  cellar: boolean;
  solved: boolean;
  id: string;
}) {
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#191b45" />
          <stop offset="1" stopColor="#3b3351" />
        </linearGradient>
      </defs>
      <rect
        className="chem-wide"
        width="480"
        height="260"
        fill={'url(#' + id + ')'}
      />
      {list(6).map((i) => (
        <g key={i} transform={'translate(207 ' + (i * 44 + 8) + ')'}>
          <path
            d="M-14 31V14A14 14 0 0 1 14 14V31Z"
            fill={i % 3 === 1 ? '#ffda8b' : '#473f58'}
            stroke="#af8055"
            strokeWidth="2"
          />
          <path
            d="M0 0V31M-14 15H14M-17 32H17"
            stroke="#624057"
            strokeWidth="3"
          />
        </g>
      ))}
      <path
        d="M84 255V49Q84 4 134 4T184 49V255Z"
        fill="#102438"
        stroke="#a06b46"
        strokeWidth="4"
      />
      <path
        d="M91 255V49Q91 12 134 12T177 49V255 M109 255V20 M159 255V20"
        stroke="#ad895d"
        strokeWidth="1.8"
        fill="none"
      />

      {solved && (
        <g className="hotel-unfold">
          {list(7).map((i) => (
            <g
              key={i}
              transform={
                'translate(217 ' +
                (30 + i * 34) +
                ') rotate(' +
                (i % 2 ? 25 : -35) +
                ')'
              }
            >
              {cellar ? (
                <path
                  d="M0 0c-5-7 8-9 8-1c0 11-17 12-17-1c0-17 25-18 26 1c0 18-29 24-30 2"
                  fill="none"
                  stroke="#91f5ec"
                  strokeWidth="3"
                />
              ) : (
                <>
                  <path d="M0 0Q-30 0-16-23Q5-20 0 0" fill="#52cb99" />
                  <path d="M-13-18L1 0" stroke="#d9ffbc" strokeWidth="2" />
                </>
              )}
            </g>
          ))}
        </g>
      )}
    </>
  );
}
export function Scene(p: SceneProps) {
  const { level: l, setup: s, outcome, inspection, comparison } = p;
  const design = l.mode === 'design',
    fix = l.mode === 'repair',
    tested = wasTested(outcome) || design;
  const r = design ? null : itinerary(l, s);
  const paths = observations(l, s);
  if (comparison) paths.push(observations(l, comparison)[0]);
  const animated = tested && r?.joined,
    first = paths[0][1],
    final = paths[0].at(-1)!;
  const step = inspection?.step ?? 0,
    stop = animated ? (step === 1 ? first : final) : 0;
  const max = Math.ceil(Math.max(12, ...(tested ? paths.flat() : [])) / 4) * 4,
    min = Math.floor(Math.min(-12, ...(tested ? paths.flat() : [])) / 4) * 4;
  const y = (k: number) => 221 - ((k - min) * 182) / (max - min);
  const id = useSvgId('hotel');
  const edit = !p.readOnly && outcome !== 'solved';
  const flip = (key: string) =>
    !edit || fix
      ? undefined
      : () => p.onSet(key, s[key] === 'On' ? 'Back' : 'On');
  const tap = (event: MouseEvent<SVGRectElement>) => {
    const { top, height } = event.currentTarget.getBoundingClientRect();
    const pin = Math.round(
      max - ((max - min) * (event.clientY - top)) / height,
    );
    p.onSet('pin', Math.max(-12, Math.min(12, pin)));
  };
  const direct = l.goal.direct;
  return (
    <>
      <style>
        {stackPanels +
          `@media(prefers-reduced-motion:no-preference){.hotel-turn,.hotel-unfold{transform-box:fill-box;transform-origin:center;animation:hotel-turn .42s ease-out}.hotel-ride{animation:hotel-ride 1.3s cubic-bezier(.22,.8,.4,1)}.hotel-unfold{animation-delay:.8s;animation-fill-mode:both}@keyframes hotel-turn{from{transform:scaleX(.05);opacity:.3}}@keyframes hotel-ride{0%{transform:translateY(var(--hotel-begin))}45%,55%{transform:translateY(var(--hotel-stop))}100%{transform:translateY(0)}}}`}
      </style>
      <g className="chem-upper">
        <Atrium
          id={id}
          cellar={s.route === 'Cellar'}
          solved={outcome === 'solved' && !!s.route}
        />
        <Label x={46} y={22} fill={gold} size={15}>
          ΔH · kJ
        </Label>
        {list(max - min + 1).map((i) => {
          const value = max - i,
            major = value % 4 === 0 || i === 0 || value === min;
          return (
            <g key={value}>
              <line
                x1={major ? 52 : 65}
                x2={major ? 183 : 78}
                y1={y(value)}
                y2={y(value)}
                stroke={value === 0 ? paper : '#7d8198'}
                strokeWidth={value === 0 ? 2 : 1}
                strokeDasharray={major && value !== 0 ? '2 5' : undefined}
              />
              {major && (
                <Label
                  x={42}
                  y={y(value) + 5}
                  fill={paper}
                  size={14}
                  anchor="end"
                >
                  {signed(value)}
                </Label>
              )}
            </g>
          );
        })}
        {direct !== undefined && (
          <line
            x1="78"
            x2="193"
            y1={y(Number(direct))}
            y2={y(Number(direct))}
            stroke={mint}
            strokeWidth="2.5"
            strokeDasharray="6 3"
          />
        )}
        {p.supported && (l.id.endsWith('-l2') || l.id.endsWith('-l5')) && (
          <rect
            x={84}
            y={y(l.id.endsWith('-l2') ? 6 : 5)}
            width={100}
            height={
              y(l.id.endsWith('-l2') ? 2 : -2) - y(l.id.endsWith('-l2') ? 6 : 5)
            }
            fill={gold}
            opacity=".26"
          />
        )}
        {tested &&
          (r?.joined ?? true) &&
          paths.map((path, i) => (
            <g key={i}>
              <polyline
                points={path
                  .map((k, j) => [91 + j * 38, y(k)].join(','))
                  .join(' ')}
                stroke={i ? coral : mint}
                fill="none"
                strokeWidth="3.5"
              />
              {path.map((k, j) => (
                <circle
                  key={j}
                  cx={91 + j * 38}
                  cy={y(k)}
                  r="4"
                  fill={i ? coral : mint}
                />
              ))}
            </g>
          ))}
        {!design && (
          <>
            <g
              key={String(p.runs) + '-' + step}
              style={
                {
                  '--hotel-begin': y(0) - y(stop) + 'px',
                  '--hotel-stop': y(first) - y(stop) + 'px',
                } as CSSProperties
              }
              className={animated && !step ? 'hotel-ride' : undefined}
            >
              {cabin(134, y(stop))}
            </g>
            <g transform={'translate(70 ' + y(Number(s.pin)) + ')'}>
              <path d="M-14-8L8 0-14 8Z" fill={gold} />
              <circle cx="-15" r="5" fill={coral} />
            </g>
            {edit && (
              <rect
                x="0"
                y="39"
                width="84"
                height="182"
                fill="transparent"
                onClick={tap}
                className="ls-game-touch"
              />
            )}
          </>
        )}
        <Label x={109} y={249} size={13} fill={mint}>
          {design
            ? 'Compare both journeys'
            : tested && !r?.joined
              ? 'Check the seam'
              : landing(stop)}
        </Label>
      </g>
      <g className="chem-lower">
        <rect
          x="236"
          y="4"
          width="235"
          height="252"
          rx="15"
          fill="#2d1b35"
          stroke="#91603e"
        />
        {r ? (
          <>
            <Label x={351} y={27} size={15} fill={paper}>
              {(s.route ? s.route + ' · ' : '') +
                (direct !== undefined
                  ? 'Goal ' + signed(Number(direct)) + ' kJ'
                  : 'Ticket desk')}
            </Label>
            <Paper
              card={r.first}
              y={42}
              cancel={!!r.second && tested && r.joined}
              top
              active={step === 1}
              flip={flip('direction')}
            />
            {r.second ? (
              <Paper
                card={r.second}
                y={138}
                cancel={tested && r.joined}
                top={false}
                active={step !== 1 && tested}
                flip={flip('second')}
              />
            ) : (
              <g>
                <path d="M255 204H452" stroke={gold} strokeWidth="2" />
                {list(r.first.copies).map((i) => (
                  <g
                    key={i}
                    transform={
                      'translate(' +
                      (354 + (i - (r.first.copies - 1) / 2) * 62) +
                      ' 180)'
                    }
                  >
                    <rect
                      x="-12"
                      y="-22"
                      width="24"
                      height="17"
                      rx="4"
                      fill="none"
                      stroke={gold}
                      strokeWidth="3"
                    />
                    <rect
                      x="-25"
                      y="-12"
                      width="50"
                      height="34"
                      rx="6"
                      stroke={gold}
                      strokeWidth="2"
                      fill="#ae5939"
                    />
                    <path
                      d="M-14-12V22M14-12V22"
                      stroke="#683449"
                      strokeWidth="4"
                    />
                    <Label x={0} y={10} fill={paper} size={14}>
                      {String(r.first.batch)}
                    </Label>
                  </g>
                ))}
              </g>
            )}
            {tested && !r.joined && (
              <Tab
                x={324}
                y={132}
                text="Unmatched seam"
                fill={coral}
                color={navy}
                size={14}
              />
            )}
            <Label x={354} y={246} fill={gold} size={15}>
              {(fix ? 'First pin ' : 'Final pin ') +
                signed(Number(s.pin)) +
                ' kJ'}
            </Label>
          </>
        ) : (
          <>
            <Label x={354} y={31} fill={gold} size={16}>
              Two wings · −1 kJ
            </Label>
            {paths.map((path, i) => (
              <g key={i}>
                <Label
                  x={354}
                  y={76 + 90 * i}
                  fill={i ? coral : mint}
                  size={15}
                >
                  {i ? 'East wing' : 'West wing'}
                </Label>
                <Label x={354} y={104 + 90 * i} fill={paper} size={18}>
                  {path.map(signed).join(' → ') + ' kJ'}
                </Label>
              </g>
            ))}
          </>
        )}
      </g>
    </>
  );
}

function Unfolded({ level: l, setup: s }: { level: Level; setup: Setup }) {
  const { first, second } = itinerary(l, s);
  const copy = (leg: Ticket) =>
    stateName(leg.from, leg.batch) + ' → ' + stateName(leg.to, leg.batch);
  const back = (leg: Ticket) =>
    stateName(leg.to, leg.batch) + ' → ' + stateName(leg.from, leg.batch);
  const pair = (leg: Ticket) => [copy(leg), back(leg)];
  function examples(): string[][] {
    switch (l.id.split('-').at(-1)) {
      case 'l1':
        return [
          [first.printed, '↓ 5 kJ'],
          ['B → A', '↑ 5 kJ'],
        ];
      case 'l2':
        return [
          ['A → B', '↑ 6 kJ'],
          ['B → C', '↓ 4 kJ'],
        ];
      case 'l3':
        return [
          [first.printed, '↓ 4 kJ'],
          [first.printed, '↓ 4 kJ'],
        ];
      case 'l4':
        return [
          [first.printed, 'B ← C'],
          ['Follow', 'A → B → C'],
        ];
      case 'l5':
        return [
          ['A · 0', '↑ 5', 'B · +5'],
          ['Zero', '↓ 2', 'C · −2'],
        ];
      case 'l6':
        return list(3).map(() => ['D D', '→', 'B B']);
      case 'l7':
        return [['A → B', 'A → B'], ['2B → 2C']];
      case 'l8':
        return [
          ['A · 0', 'B · +8', 'D · +3'],
          ['A · 0', 'C · −4', 'D · +3'],
        ];
      case 'r1':
        return list(3).map(() => pair(first));
      case 'r2':
        return list(2).map(() => ['A → B', 'B → C']);
      case 'r3':
        return [
          [first.printed, '+3 kJ'],
          [copy(first), '−3 kJ'],
        ];
      default:
        return [
          ['Print', second!.printed],
          ['Travel', copy(second!)],
        ];
    }
  }
  return (
    <aside aria-label="Unfolded ticket guide">
      {examples().map((row, i) => (
        <div
          key={i}
          style={{ display: 'flex', gap: 4, maxWidth: 360, marginTop: 4 }}
        >
          {row.map((text, k) => (
            <span
              key={k}
              style={{
                flex: 1,
                padding: 5,
                textAlign: 'center',
                borderRadius: 6,
                border: '1px dashed #77503a',
                background: paper,
                color: navy,
                fontWeight: 700,
              }}
            >
              {text}
            </span>
          ))}
        </div>
      ))}
    </aside>
  );
}

export function Tools({
  level: l,
  setup: s,
  outcome,
  supported,
  inspection,
  onInspect,
  comparison,
  readOnly,
}: SceneProps) {
  if (readOnly) return null;
  if (l.mode === 'design')
    return (
      <p>
        Compare the west and east stops on the same axis. The dashed line marks
        −1 kJ.
      </p>
    );
  const { first, second, joined, intermediate, final, request } = itinerary(
    l,
    s,
  );
  const step = inspection?.step ?? 0,
    tested = wasTested(outcome);
  const batch = Number(l.goal.quantity ?? 1);
  return (
    <>
      <p>
        <strong>
          {stateName(request[0], batch)} → {stateName(request[1], batch)}
        </strong>
        {l.goal.direct !== undefined
          ? ' · direct change ' +
            signed(Number(l.goal.direct)) +
            ' kJ. ' +
            (outcome === 'solved'
              ? 'Ticket restored.'
              : 'Restore the missing value as printed.')
          : outcome === 'solved'
            ? ' · signed journey complete.'
            : ' · tap a ticket to reverse it.'}{' '}
        {outcome !== 'solved' && 'Tap the left rail to move the pin.'}
      </p>
      {tested && (
        <>
          <ol className="ls-game-list">
            {[first, ...(second ? [second] : [])].map((t, i) => (
              <li key={i}>
                <span style={{ fontWeight: step === i + 1 ? 800 : 500 }}>
                  {t.copies} × {t.printed} ({signed(t.value)} kJ),{' '}
                  {t.back ? 'reversed' : 'as printed'} gives {t.equation},{' '}
                  {signed(t.delta)} kJ.{' '}
                  {joined
                    ? 'Landing ' + landing(i === 0 ? intermediate : final) + '.'
                    : ''}
                </span>
              </li>
            ))}
          </ol>
          {second &&
            (joined ? (
              <p>
                Cancel <del>{stateName(first.to, first.amount)}</del> on both
                sides. {stateName(first.from, first.amount)} →{' '}
                {stateName(second.to, second.amount)} gives {landing(final)}.
              </p>
            ) : (
              <p>
                Unmatched at the seam. The first ticket gives{' '}
                {stateName(first.to, first.amount)} and the second needs{' '}
                {stateName(second.from, second.amount)}.
              </p>
            ))}
          <button
            type="button"
            onClick={() => onInspect?.('step', (step + 1) % (second ? 3 : 2))}
          >
            Step through
          </button>
          <span aria-live="polite">
            {step === 1
              ? ' First ticket · ' + first.equation
              : step === 2
                ? ' Second ticket · ' + second?.equation
                : ' Full journey'}
          </span>
        </>
      )}
      {comparison && (
        <p>
          The first trace rises or falls through{' '}
          {landing(Number(comparison.pin))}. Both keys must reach +3 kJ.
        </p>
      )}
      {supported && (
        <>
          <Unfolded level={l} setup={s} />
          <p>
            Trace the changes from zero. {first.copies} ×{' '}
            {signed(first.back ? -first.value : first.value)} kJ{' '}
            {second
              ? 'then ' +
                second.copies +
                ' × ' +
                signed(second.back ? -second.value : second.value) +
                ' kJ'
              : ''}
            .
          </p>
        </>
      )}
      <details>
        <summary style={{ cursor: 'pointer', paddingBlock: 10 }}>
          What is a floor?
        </summary>
        Each letter is a complete fictional state with the same composition per
        batch. Each page is separate, at fixed temperature and pressure. The
        scale shows net enthalpy change for the stated quantity, never
        activation energy or the actual sequence of a reaction.
      </details>
    </>
  );
}

export function model({ level, setup, outcome }: ModelProps): Model3D {
  const design = level.mode === 'design';
  const paths = observations(level, setup);
  const r = design ? null : itinerary(level, setup);
  const tested = wasTested(outcome) || design;
  const max = Math.max(12, ...(tested ? paths.flat().map(Math.abs) : []));
  const height = (value: number) => 1.65 + (value * 1.24) / max;
  const solids: Solid[] = [
    box3([0, 0.08, 0], [4.6, 0.14, 2], navy),
    box3([0, 0.18, 0], [4.36, 0.075, 1.88], gold, { metal: true }),
    box3([0, 0.215, 0], [4.24, 0.04, 1.8], '#523145'),
    box3([0, 1.6, -0.67], [3.62, 2.91, 0.16], '#4d2a40'),
    box3([0, 3.08, -0.34], [3.96, 0.14, 1.12], gold, { metal: true }),
    box3([0, 3.23, -0.34], [3.74, 0.2, 0.93], '#622e43'),
    box3([0, height(0), 0.16], [3.84, 0.027, 0.16], paper, { glow: 0.24 }),
  ];
  for (const side of [-1, 1]) {
    const x = side * 1.29;
    solids.push(
      box3([x, 1.65, -0.33], [1.06, 2.85, 0.68], '#70364b'),
      disc3([side * 1.84, 1.65, 0.056], 0.11, 2.9, gold, { metal: true }),
      disc3([x, 3.39, -0.34], 0.87, 0.38, '#257571', { sides: 8, taper: 0.28 }),
      ball3([x, 3.65, -0.34], 0.16, gold, { metal: true }),
    );
    for (let i = 0; i < 6; i++)
      for (const dx of [-0.22, 0.22]) {
        const at: V3 = [x + dx, 0.5 + i * 0.446, 0.022];
        const color = (i + (dx < 0 ? 1 : 0)) % 3 === 0 ? '#805b55' : '#ffc578';
        solids.push(
          box3(at, [0.255, 0.258, 0.05], color, { glow: 0.33 }),
          ball3([at[0], at[1] + 0.126, at[2]], 0.254, color, {
            size: [0.254, 0.22, 0.052],
            glow: 0.33,
          }),
          box3([at[0], at[1] - 0.13, 0.086], [0.32, 0.049, 0.14], gold, {
            metal: true,
          }),
        );
      }
  }
  for (let i = -12; i <= 12; i++)
    solids.push(
      box3([-0.85, height(i), 0.27], [i % 4 ? 0.09 : 0.19, 0.016, 0.05], gold, {
        metal: true,
      }),
    );
  if (!design)
    solids.push(
      ball3([-0.82, height(Number(setup.pin)), 0.41], 0.14, coral, {
        glow: 0.8,
      }),
    );
  if (level.goal.direct !== undefined)
    solids.push(
      box3(
        [0, height(Number(level.goal.direct)), 0.26],
        [1.52, 0.03, 0.06],
        mint,
        { glow: 0.4 },
      ),
    );
  for (const [index, path] of paths.entries()) {
    const y = height(tested && (r?.joined ?? true) ? path.at(-1)! : 0),
      x = design ? index * 0.72 - 0.36 : 0;
    const color = index ? coral : mint;
    if (tested && (r?.joined ?? true))
      for (let k = 1; k < path.length; k++)
        solids.push(
          stick(
            [x - 0.27 + 0.27 * (k - 1), height(path[k - 1]), 0.83],
            [x - 0.27 + 0.27 * k, height(path[k]), 0.83],
            0.034,
            color,
            { glow: 0.34 },
          ),
        );
    solids.push(
      box3([x, y, 0.24], [0.57, 0.39, 0.51], gold, { metal: true }),
      box3([x, y, 0.5], [0.46, 0.3, 0.045], navy),
      box3([x, y, 0.532], [0.01, 0.27, 0.021], gold),
      box3([x, y + 0.196, 0.24], [0.644, 0.047, 0.58], color, { glow: 0.45 }),
      box3([x, y - 0.16, 0.24], [0.64, 0.056, 0.58], color),
    );
    for (const dx of [-0.21, 0.21])
      solids.push(
        stick([x + dx, y + 0.209, 0.22], [x + dx, 3.06, 0.22], 0.017, gold),
      );
  }
  if (setup.route === 'Glasshouse') {
    for (let i = -3; i <= 3; i++)
      solids.push(
        ball3([i * 0.2, 3.35, 0.09], 0.18, i % 2 ? '#5da779' : '#b3eca4', {
          size: [0.136, 0.44, 0.17],
          turn: [0, 0, i * 19],
        }),
      );
  } else if (setup.route === 'Cellar') {
    for (let i = 0; i < 18; i++) {
      const a = i * 0.66;
      solids.push(
        ball3(
          [Math.cos(a) * 0.014 * i, 0.46 + Math.sin(a) * 0.012 * i, 0.654],
          0.07,
          mint,
          { glow: 0.58 },
        ),
      );
    }
  }
  return {
    solids,
    lighting: 'night',
    focus: [0, 1.75, 0],
    distance: 7.2,
    sky: '#1d1d3d',
    horizon: '#98604a',
    lamps: [
      { at: [0, 3.2, 1.3], color: gold, power: 4 },
      { at: [1, 0.46, 1.5], color: mint, power: 1.8 },
    ],
    sun: [-3, 5, 6],
  };
}

export function Opening() {
  const metal = useSvgId('vimo-key');
  const glow = useSvgId('vimo-sky');
  return (
    <>
      <defs>
        <linearGradient id={metal} x2=".3" y2="1">
          <stop stopColor="#ffefa0" />
          <stop offset=".5" stopColor="#f9b456" />
          <stop offset="1" stopColor="#b36024" />
        </linearGradient>
        <linearGradient id={glow} x2="0" y2="1">
          <stop stopColor="#121c37" />
          <stop offset="1" stopColor="#70334c" />
        </linearGradient>
      </defs>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .vimo-up{animation:vimo-up 1.5s ease-in-out both}.vimo-down{animation:vimo-down 1.65s ease-in-out both}.vimo-garden{animation:vimo-garden 1.92s both}
 @keyframes vimo-up{0%,12%{transform:translateY(68px)}80%{transform:translateY(-4px)}}
 @keyframes vimo-down{0%,24%{transform:translateY(-34px)}85%{transform:translateY(4px)}}
 @keyframes vimo-garden{0%,60%{opacity:.25}85%{opacity:1}}
 }`}</style>
      <rect width="480" height="180" fill={'url(#' + glow + ')'} />
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(480 0) scale(-1 1)' : undefined}>
          <path
            d="M7 180V50Q7 15 39 15T71 50V180Z"
            fill="#1f2541"
            stroke={gold}
            strokeWidth="2"
          />
          <path
            d="M13 180V51Q13 22 39 22T65 51V180M39 22V142M13 51H65M14 105H65"
            stroke="#b6855e"
            fill="none"
            strokeWidth="2"
          />
          <path d="M24 47A16 16 0 0 1 55 47" fill="#fbd78a" />
          {list(3).map((k) => (
            <path
              key={k}
              d={'M17 ' + (61 + k * 14) + 'h16m12 0h16'}
              stroke="#ffda92"
              strokeWidth="5"
            />
          ))}
          <path
            d="M20 130H58L52 170H26Z"
            fill="#aa4d39"
            stroke={gold}
            strokeWidth="2"
          />
          <path
            d="M39 130Q3 130 9 104Q33 108 35 124Q24 83 44 79Q56 104 44 119Q61 84 73 104Q68 130 39 130Z"
            fill="#59c29b"
          />
          <path
            d="M39 130L17 112M39 130L43 92M39 130L63 109"
            stroke="#ffeb9e"
            fill="none"
          />
        </g>
      ))}
      <path
        d="M87 172V22H164L176 8H304L316 22H393V172Z"
        fill="#132239"
        stroke={gold}
        strokeWidth="3"
      />
      {[110, 370].map((x) => (
        <g key={x}>
          <path d={'M' + x + ' 32v128'} stroke="#ab7950" strokeWidth="5" />
          <path
            d={'M' + x + ' 32v128'}
            stroke="#ffdfa1"
            strokeDasharray="2 8"
            strokeWidth="4"
          />
        </g>
      ))}
      {['Glasshouse', 'Garden', 'Lobby', 'Cellar'].map((text, i) => (
        <g
          key={text}
          transform={'translate(240 ' + (45 + 34 * i) + ')'}
          className={i === 1 ? 'vimo-garden' : undefined}
        >
          <path
            d="M-68-13H68L76 0 68 13H-68L-76 0Z"
            fill={i === 1 ? mint : paper}
            stroke="#b87843"
            strokeWidth="2"
          />
          <Label x={0} y={5} size={16}>
            {text}
          </Label>
          <circle cx="-62" r="2" fill="#925935" />
          <circle cx="62" r="2" fill="#925935" />
        </g>
      ))}
      {[0, 1].map((i) => (
        <g
          key={i}
          transform={i ? 'translate(370 147) scale(-1 1)' : 'translate(110 45)'}
        >
          <g className={i ? 'vimo-down' : 'vimo-up'}>
            <circle
              r="15"
              fill={navy}
              stroke={'url(#' + metal + ')'}
              strokeWidth="7"
            />
            <path
              d="M14-5H52V10H46V5H40V12H33V4H14Z"
              fill={'url(#' + metal + ')'}
              stroke="#fff5cb"
            />
            <path d="M17-2H48" stroke={paper} strokeWidth="2" />
            <path
              d={i ? 'M-5-3L0 4 5-3' : 'M-5 3L0-4 5 3'}
              stroke={paper}
              strokeWidth="3"
              fill="none"
            />
          </g>
        </g>
      ))}
    </>
  );
}
