import { stackPanels } from './chemistry-panels';
import type { Model3D, Solid } from '@/lib/three-d/model';
import {
  Label,
  list,
  wasTested,
  type SceneProps,
  type ModelProps,
} from '../scene-kit';
import { ball3, disc3, useSvgId, Tab } from './grade7-kit';
import { stick, type V3 } from './grade7-props';
import {
  brooch,
  drawings,
  fragments,
  frames,
} from '@/lib/games/invisible-seats';

const gold = '#f9c878',
  ivory = '#fff7df',
  velvet = '#162b38',
  jade = '#7ff6d9',
  rose = '#ffafa2';
type Frame = ReturnType<typeof brooch>;
// The tetrahedron's base lies a third of a radius beneath the centre.
// A and C, B and F, U and D remain true antipodes in the octahedron.
function directions(n: number): V3[] {
  const belt = (count: number, dy = 0) =>
    list(count).map((i): V3 => {
      const r = Math.sqrt(1 - dy * dy),
        a = (i / count + (count === 3 ? 0 : 0.075)) * Math.PI * 2;
      return [r * Math.cos(a), dy, r * Math.sin(a)];
    });
  const poles: V3[] = [
    [0, 1, 0],
    [0, -1, 0],
  ];
  if (n === 2) return poles;
  if (n === 3) return belt(3);
  if (n === 4) return [...belt(3, -1 / 3), [0, 1, 0]];
  return [...poles, ...belt(n - 2)];
}
function project([x, y, z]: V3, angle: number) {
  const a = (angle * Math.PI) / 180;
  return [
    x,
    -y * Math.cos(a) + z * Math.sin(a),
    z * Math.cos(a) + y * Math.sin(a),
  ];
}
function Outline({
  n,
  pads,
  angle,
  color,
  scale,
}: {
  n: number;
  pads: string[];
  angle: number;
  color: string;
  scale: number;
}) {
  return (
    <g>
      {directions(n).map((point, i) => {
        if (pads.includes('UDABCF'[i])) return null;
        const [x, y] = project(point, angle);
        return (
          <g key={i}>
            <path
              d={'M0 0L' + x * scale + ' ' + y * scale}
              stroke={color}
              strokeWidth={2.6}
            />
            <circle cx={x * scale} cy={y * scale} r={4} fill={color} />
          </g>
        );
      })}
      <circle r="4" fill={color} />
    </g>
  );
}
function Gem({
  pad,
  letter,
  conflict,
}: {
  pad: boolean;
  letter: string;
  conflict: boolean;
}) {
  return (
    <g>
      {conflict && (
        <circle
          r={22}
          fill="none"
          stroke="#ff8967"
          strokeWidth="3"
          strokeDasharray="4 3"
        />
      )}
      {pad ? (
        <>
          <circle
            r="17"
            fill="#422c4b"
            stroke={rose}
            strokeDasharray="2 3"
            strokeWidth="2.5"
          />
          <circle cx="-4" cy="-9" r="2" fill={ivory} />
          <circle cx="4" cy="-9" r="2" fill={ivory} />
        </>
      ) : (
        <>
          <path
            d="M-17 0 -12-12 0-17 12-12 17 0 12 12 0 17 -12 12Z"
            fill="#3ad8be"
            stroke={gold}
            strokeWidth="2.2"
          />
          <path d="M-17 0L-5-6 0-17 12-12 5-4Z" fill="#edfff1" />
          <path d="M-17 0L-6 4 0 17 12 12 17 0 0 6 -12 12Z" fill="#187787" />
          <path d="M-8-6H8L12 1 5 9H-6L-12 1Z" fill="#baffec" />
        </>
      )}
      <Label x={0} y={pad ? 9 : 5} size={14} fill={pad ? ivory : velvet}>
        {letter}
      </Label>
    </g>
  );
}
function Mount({
  p,
  f,
  angle,
  show,
  suffix,
}: {
  p: SceneProps;
  f: Frame;
  angle: number;
  show: boolean;
  suffix: string;
}) {
  const { level: l, outcome, misconception, setup: s } = p;
  const interactive = !p.readOnly && outcome !== 'solved';
  const seat = l.mode === 'seat';
  const sites = directions(f.seats)
    .map((point, i) => {
      const [x, y, z] = project(point, angle),
        name = f.sockets[i];
      return { x: x * 88, y: y * 88, z, name, pad: f.pads.includes(name) };
    })
    .sort((a, b) => a.z - b.z);
  const settled = wasTested(outcome);
  const issue = settled && misconception !== null;
  const selected = sites.filter((site) => show || !site.pad);
  const act = (name: string) => {
    if (!interactive) return;
    if (seat) p.onSet(name, s[name] === 'stone' ? 'pad' : 'stone');
    else p.onSet('pads' + suffix, (Number(s['pads' + suffix]) + 1) % 4);
  };
  return (
    <g>
      <circle r={109} fill="#0b2934" stroke="#d0b076" strokeWidth={1.5} />
      <circle
        r={102}
        fill="none"
        stroke="#986f4d"
        strokeWidth="1"
        strokeDasharray="1 5"
      />
      {f.seats >= 5 && (
        <ellipse
          rx="88"
          ry={88 * Math.sin((angle * Math.PI) / 180)}
          stroke="#63828b"
          fill={p.supported && f.seats === 5 ? '#577d783c' : 'none'}
          strokeDasharray="5 5"
        />
      )}
      <g key={p.runs} className={settled ? 'brooch-release' : ''}>
        {selected.map(({ name, x, y, z, pad }) => (
          <g key={name}>
            {z > 0.28 && !pad ? (
              <path
                d={
                  'M0 0L' +
                  (x - (6 * y) / 88) +
                  ' ' +
                  (y + (6 * x) / 88) +
                  'L' +
                  (x + (6 * y) / 88) +
                  ' ' +
                  (y - (6 * x) / 88) +
                  'Z'
                }
                fill={gold}
              />
            ) : (
              <line
                x1={0}
                y1={0}
                x2={x}
                y2={y}
                stroke={pad ? rose : gold}
                strokeWidth={pad ? 2 : 4}
                strokeDasharray={pad ? '2 4' : z < -0.28 ? '5 4' : undefined}
              />
            )}
          </g>
        ))}
        {p.supported && f.seats === 6 && (
          <g stroke={rose} strokeDasharray="4 3">
            {sites.map(({ name, x, y }) => (
              <line key={name} x1={-x} y1={-y} x2={x} y2={y} />
            ))}
          </g>
        )}
        <circle r="13" fill="#e59631" stroke={gold} strokeWidth="2" />
        <circle r="8" fill="#fff2c0" />
        <circle cx="-4" cy="-6" r="3" fill="#fff" />
        {selected.map(({ name, x, y, pad }) => (
          <g
            key={name}
            transform={'translate(' + x + ' ' + y + ')'}
            className={interactive ? 'ls-game-touch' : undefined}
            onClick={() => act(name)}
          >
            <circle r="23" fill="transparent" />
            <Gem
              pad={pad}
              letter={name}
              conflict={
                issue &&
                pad &&
                (['opposite', 'vacancy', 'reserves'].includes(
                  String(misconception),
                ) ||
                  (['U', 'D'].includes(name) &&
                    ['pole', 'poles', 'contacts'].includes(
                      String(misconception),
                    )))
              }
            />
          </g>
        ))}
      </g>
      {interactive && !seat && (
        <g
          className="ls-game-touch"
          onClick={() => p.onSet('seats' + suffix, 2 + ((f.seats - 1) % 5))}
        >
          <circle r="14" fill="transparent" />
        </g>
      )}
      {f.spare > 0 && (
        <Tab
          x={0}
          y={78}
          text={f.spare + ' pad in tray'}
          fill={rose}
          color={velvet}
          size={13}
        />
      )}
      {outcome === 'solved' &&
        list(10).map((i) => (
          <g key={i} transform={'rotate(' + i * 36 + ') translate(0 -100)'}>
            <path
              d="M0-9L2-2 6 0 2 2 0 9-2 2-6 0-2-2Z"
              className="brooch-glint"
              style={{ animationDelay: i * 43 + 'ms' }}
              fill={gold}
            />
          </g>
        ))}
    </g>
  );
}
function Lewis({ name, help }: { name: string; help?: boolean }) {
  const f = fragments[name],
    atoms = f.attached;
  return (
    <g>
      {list(atoms).map((i) => {
        const a = (Math.PI * 2 * i) / atoms + (atoms === 4 ? Math.PI / 4 : 0);
        const x = Math.cos(a),
          y = Math.sin(a);
        return (
          <g key={i}>
            {help && (
              <line
                x1={x * 12}
                y1={y * 12}
                x2={x * 33}
                y2={y * 33}
                stroke="#f5cb78"
                strokeWidth="13"
                strokeLinecap="round"
              />
            )}
            {(f.double ? [-3, 3] : [0]).map((d) => (
              <line
                key={d}
                x1={x * 10 + y * d}
                y1={y * 10 - x * d}
                x2={x * 33 + y * d}
                y2={y * 33 - x * d}
                stroke={velvet}
                strokeWidth="2"
              />
            ))}
            <Label x={x * 43} y={y * 43 + 5} size={15}>
              {f.neighbour}
            </Label>
          </g>
        );
      })}
      <Label x={0} y={5} size={16}>
        {f.centre}
      </Label>
      {list(f.pairs).map((i) => {
        const a =
          atoms === 2
            ? (f.pairs === 3
                ? [-Math.PI / 3, Math.PI / 2, (-2 * Math.PI) / 3]
                : [-Math.PI / 2, Math.PI / 2])[i]
            : atoms === 4
              ? (-0.5 + i) * Math.PI
              : ((i * 2 + 1) * Math.PI) / atoms;
        return (
          <g
            key={i}
            transform={'rotate(' + (a * 180) / Math.PI + ') translate(19 0)'}
          >
            {help && (
              <ellipse
                rx="5"
                ry="7"
                fill="none"
                stroke="#be412e"
                strokeWidth="1.5"
              />
            )}
            <circle cy="-3" r="2" fill={velvet} />
            <circle cy="3" r="2" fill={velvet} />
          </g>
        );
      })}
      {f.charge && (
        <>
          <path
            d="M-46-46H-53V46H-46M49-46H56V46H49"
            fill="none"
            stroke={velvet}
            strokeWidth="2"
          />
          <Label x={66} y={-39} size={20}>
            +
          </Label>
        </>
      )}
    </g>
  );
}
export function Scene(p: SceneProps) {
  const { level, setup, inspection, comparison, outcome } = p;
  const id = useSvgId('velvet');
  const f = brooch(level, setup),
    drawingsHere = drawings(level);
  const design = level.mode === 'design',
    seat = level.mode === 'seat';
  const tilt = inspection?.inspect ? 18 : 48;
  const show =
    outcome !== 'solved' ||
    !!(inspection?.show ?? (comparison || level.mode === 'design'));
  return (
    <>
      <defs>
        <radialGradient id={id}>
          <stop stopColor="#47656b" />
          <stop offset="1" stopColor="#0e1d31" />
        </radialGradient>
      </defs>
      <style>
        {stackPanels +
          `@media(prefers-reduced-motion:no-preference){.brooch-release{animation:brooch-spring .65s ease-out}.brooch-glint{animation:brooch-glint .4s ease-out both}@keyframes brooch-spring{0%{transform:scale(.62) rotate(-16deg)}65%{transform:scale(1.07) rotate(3deg)}}@keyframes brooch-glint{0%{transform:scale(0)}60%{transform:scale(1.6)}100%{transform:scale(.45)}}}`}
      </style>
      <rect
        className="chem-wide"
        width="480"
        height="260"
        fill={'url(#' + id + ')'}
      />
      <rect
        className="chem-wide"
        x="4"
        y="4"
        width="472"
        height="252"
        rx="12"
        fill="none"
        stroke={gold}
        strokeWidth="1.5"
      />
      {(design ? ['', '2'] : ['']).map((suffix, i) => (
        <g key={suffix} className={i ? 'chem-lower' : 'chem-upper'}>
          <g
            transform={'translate(' + (design ? 121 + i * 238 : 130) + ' 120)'}
          >
            <Mount
              f={suffix ? brooch(level, setup, suffix) : f}
              p={p}
              suffix={suffix}
              angle={tilt}
              show={show}
            />
            <Label x={0} y={128} fill={ivory} size={14}>
              {(design ? 'Pin ' + (i + 1) + ' · ' : '') +
                (suffix ? setup.seats2 : f.seats) +
                ' seats · ' +
                (suffix ? brooch(level, setup, suffix).visible : f.visible) +
                ' stones'}
            </Label>
          </g>
        </g>
      ))}
      {!design && (
        <g className="chem-lower">
          <rect x="248" y="12" width="219" height="126" rx="9" fill={ivory} />
          {drawingsHere.map((name, i) => (
            <g
              key={name}
              transform={
                'translate(' +
                (drawingsHere.length === 1 ? 356 : 304 + i * 107) +
                ' 84)'
              }
            >
              <Label x={0} y={-53} size={15}>
                {name}
              </Label>
              <g
                transform={
                  drawingsHere.length === 1 ? 'scale(.96)' : 'scale(.85)'
                }
              >
                <Lewis name={name} help={p.supported || level.stage === 2} />
              </g>
            </g>
          ))}
          <Label x={358} y={158} size={13} fill={ivory}>
            Terminal pairs omitted
          </Label>
          {seat && f.seats === 5 && (level.stage === 3 || p.supported) ? (
            <g>
              <Label x={358} y={185} size={15} fill={gold}>
                Contacts at 90°
              </Label>
              <Label x={358} y={211} size={15} fill={ivory}>
                U, D · 3 each
              </Label>
              <Label x={358} y={235} size={15} fill={ivory}>
                A, B, C · 2 each
              </Label>
            </g>
          ) : (
            [90, 0].map((angle, i) => (
              <g key={i} transform={'translate(' + (306 + i * 103) + ' 202)'}>
                {comparison && (
                  <Outline
                    n={Number(comparison.seats)}
                    pads={brooch(level, comparison).pads}
                    angle={angle}
                    color={rose}
                    scale={32}
                  />
                )}
                <Outline
                  n={f.seats}
                  pads={f.pads}
                  angle={angle}
                  color={jade}
                  scale={29}
                />
                <Label x={0} y={44} size={14} fill={ivory}>
                  {i ? 'Elevation' : 'Plan'}
                </Label>
              </g>
            ))
          )}
        </g>
      )}
    </>
  );
}
export function Tools({
  inspection,
  onInspect,
  level,
  setup,
  outcome,
  readOnly,
  supported,
  comparison,
}: SceneProps) {
  if (readOnly) return null;
  const show = !!(inspection?.show ?? (comparison || level.mode === 'design'));
  const edge = !!inspection?.inspect,
    f = brooch(level, setup);
  return (
    <>
      <div>
        <button
          type="button"
          aria-pressed={edge}
          onClick={() => onInspect?.('inspect', edge ? 0 : 1)}
        >
          Inspect {edge ? 'from above' : 'from the side'}
        </button>
        {outcome === 'solved' && (
          <button
            type="button"
            aria-pressed={show}
            onClick={() => onInspect?.('show', show ? 0 : 1)}
          >
            Show all seats
          </button>
        )}
      </div>
      <p>
        {edge ? 'Side' : 'Upper'} view. Dotted pads hold lone pairs. Wedges come
        towards you and dashed bonds recede.{' '}
        {outcome === 'solved'
          ? 'Inspect the frame or reveal the hidden positions.'
          : level.mode === 'seat'
            ? 'Tap a socket to exchange a pad and a stone.'
            : 'Tap the gold stud to resize the frame or an outer seat to cycle the pads.'}
      </p>
      {level.mode === 'seat' && (
        <p>
          U and D are poles.{' '}
          {f.seats === 5
            ? 'A, B and C form the belt.'
            : 'A, B, C and F form the square belt.'}
        </p>
      )}

      {supported && level.mode === 'silhouette' && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {drawings(level).map((name) => {
            const t = fragments[name];
            const n = t.pairs + t.attached;
            const hint = brooch(level, { seats: n, pads: t.pairs });
            return (
              <div key={name}>
                <strong>
                  {name} · {t.attached} outer atoms
                </strong>
                <svg
                  role="img"
                  aria-label={
                    'Plan and elevation of ' +
                    name +
                    ' with ' +
                    t.pairs +
                    ' lone pairs removed'
                  }
                  width="170"
                  height="80"
                  viewBox="0 0 170 80"
                  style={{ display: 'block', maxWidth: '100%' }}
                >
                  {[90, 0].map((angle, i) => (
                    <g
                      key={i}
                      transform={'translate(' + (42 + 86 * i) + ' 40)'}
                    >
                      <Outline
                        n={n}
                        pads={hint.pads}
                        angle={angle}
                        scale={32}
                        color="#116553"
                      />
                    </g>
                  ))}
                </svg>
              </div>
            );
          })}
        </div>
      )}
      {supported && level.id.endsWith('-r2') && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {f.sockets.map((socket) => (
            <div key={socket} style={{ textAlign: 'center' }}>
              <svg
                width="56"
                height="56"
                viewBox="-28 -28 56 56"
                aria-hidden="true"
              >
                <Outline
                  n={6}
                  pads={[socket]}
                  angle={42}
                  color="#116553"
                  scale={23}
                />
              </svg>
              <div>Pad {socket}</div>
            </div>
          ))}
        </div>
      )}
      {level.mode !== 'design' && (
        <p>Lewis fragments omit the terminal lone pairs.</p>
      )}
      {outcome === 'solved' && level.mode !== 'design' && (
        <p>
          {f.shape} · {f.visible} outer stones. {f.seats} domains in the full
          frame.
        </p>
      )}
      {level.mode === 'design' && (
        <p>
          First pin · {f.seats} seats and {f.pads.length} pads. Second pin ·{' '}
          {setup.seats2} seats and {brooch(level, setup, '2').pads.length} pads.
        </p>
      )}
      <details>
        <summary style={{ cursor: 'pointer', paddingBlock: 12 }}>
          Mould reference · idealised directions
        </summary>
        <p>
          A marks the central atom. X counts bonded neighbours. E counts central
          lone pairs. Repulsion can distort the angles.
        </p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,11rem),1fr))',
            gap: 8,
          }}
        >
          {Object.entries(frames).map(([n, shapes]) => (
            <section
              key={n}
              style={{
                padding: 8,
                border: '1px solid #9cb4be',
                borderRadius: 12,
              }}
            >
              <strong>
                {n} · {shapes[0]}
              </strong>
              {shapes.map((name, i) => {
                const pads = brooch(
                  { ...level, mode: 'silhouette', goal: {} },
                  { seats: Number(n), pads: i },
                ).pads;
                return (
                  <div
                    key={i}
                    style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                  >
                    <svg
                      width={54}
                      height={54}
                      viewBox="-27 -27 54 54"
                      aria-hidden="true"
                      style={{ flexShrink: 0 }}
                    >
                      <Outline
                        n={Number(n)}
                        pads={pads}
                        angle={Number(n) === 5 ? 18 : 40}
                        color="#006956"
                        scale={22}
                      />
                    </svg>
                    <span>
                      AX{Number(n) - i}
                      {i ? 'E' + (i > 1 ? i : '') : ''} · {name}
                    </span>
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      </details>
    </>
  );
}
export function model({ level, setup, outcome }: ModelProps): Model3D {
  const solids: Solid[] = [];
  const design = level.mode === 'design';
  for (const suffix of design ? ['', '2'] : ['']) {
    const f = brooch(level, setup, suffix);
    const cx = design ? (suffix ? 1.36 : -1.36) : 0;
    const at: V3 = [cx, 1.55, 0];
    solids.push(
      disc3([cx, 0.12, 0], 2.62, 0.22, '#16263a', { sides: 8 }),
      disc3([cx, 0.25, 0], 2.48, 0.07, gold, { sides: 8, metal: true }),
      disc3([cx, 0.32, 0], 2.36, 0.13, '#1b4651', { sides: 8 }),
      stick([cx, 0.36, -0.28], [cx, 1.56, -0.28], 0.052, gold, { metal: true }),
      stick([cx, 1.55, -0.28], at, 0.06, gold, { metal: true }),
      ball3(at, 0.45, gold, { rough: 0.25, metal: true }),
      ball3([cx, 1.55, 0.172], 0.2, ivory, { glow: 0.25 }),
    );
    for (let i = 0; i < 16; i++)
      solids.push(
        ball3(
          [
            cx + Math.cos((Math.PI * i) / 8) * 1.02,
            0.41,
            Math.sin((Math.PI * i) / 8) * 1.02,
          ],
          0.061,
          gold,
          { metal: true },
        ),
      );
    directions(f.seats).forEach(([x, y, z], i) => {
      const point: V3 = [cx + x, 1.55 + y, z];
      const pad = f.pads.includes(f.sockets[i]);
      solids.push(
        stick(at, point, pad ? 0.029 : 0.055, pad ? rose : gold, {
          metal: true,
        }),
      );
      if (pad) {
        solids.push(
          ball3(point, 0.43, rose, {
            clear: outcome === 'solved' ? 0.8 : 0.45,
          }),
        );
        for (const d of [-0.08, 0.08])
          solids.push(
            ball3([point[0] + d, point[1], point[2]], 0.109, ivory, {
              glow: 0.8,
            }),
          );
      } else {
        const [u, v, w] = point;
        solids.push(
          disc3([u, v - 0.065, w], 0.16, 0.23, '#038c91', {
            taper: 2.8,
            sides: 7,
            rough: 0.2,
          }),
          disc3([u, v + 0.096, w], 0.448, 0.12, '#50e4c0', {
            taper: 0.57,
            sides: 7,
            rough: 0.17,
          }),
          {
            shape: 'torus',
            at: [u, v + 0.036, w],
            size: [0.49, 0.038, 0.49],
            color: gold,
            metal: true,
          },
          ball3([u + 0.075, v + 0.155, w], 0.061, ivory, { glow: 0.7 }),
        );
      }
    });
  }
  return {
    solids,
    focus: [0, 1.06, 0],
    distance: design ? 6.35 : 5.2,
    lighting: 'studio',
    sky: '#102334',
    horizon: '#44616e',
    lamps: [
      { at: [-1.5, 3, 2], color: '#fff3bf', power: 3 },
      { at: [2, 2, -2], color: '#57f8df', power: 2.7 },
    ],
  };
}

export function Opening() {
  const silk = useSvgId('mahi-velvet');
  const cushion = useSvgId('mahi-pad');
  return (
    <>
      <defs>
        <radialGradient id={silk} cy=".36">
          <stop stopColor="#29615e" />
          <stop offset=".74" stopColor="#143148" />
          <stop offset="1" stopColor="#0c1b2a" />
        </radialGradient>
        <radialGradient id={cushion} cx=".35" cy=".28" r=".8">
          <stop stopColor="#fffaed" stopOpacity=".8" />
          <stop offset=".5" stopColor={rose} stopOpacity=".12" />
          <stop offset="1" stopColor="#ec96c9" stopOpacity=".6" />
        </radialGradient>
      </defs>
      <style>{`@media(prefers-reduced-motion:no-preference){
  .mahi-visit{animation:mahi-visit 1.4s ease-out both}
  .mahi-lustre{animation:mahi-lustre 1.8s ease-out both}
  @keyframes mahi-visit{0%,18%{transform:translateY(-34px) scale(.65);opacity:0}64%{transform:translateY(4px) scale(1.07,.9)}82%{transform:translateY(-3px) scale(.96,1.04)}}
  @keyframes mahi-lustre{0%,48%{opacity:0;transform:rotate(-55deg) scale(.2)}78%{transform:rotate(15deg) scale(1.44)}}
  }`}</style>
      <rect width="480" height="180" fill="#83462f" />
      <rect
        x="6"
        y="4"
        width="468"
        height="172"
        rx="20"
        fill="#451e29"
        stroke={gold}
        strokeWidth="2"
      />
      <rect
        x="15"
        y="12"
        width="450"
        height="156"
        rx="16"
        fill={'url(#' + silk + ')'}
        stroke="#b97f4c"
        strokeWidth="3"
      />
      <rect
        x="23"
        y="20"
        width="434"
        height="140"
        rx="12"
        fill="none"
        stroke={gold}
        strokeDasharray="1 5"
      />
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(480 0) scale(-1 1)' : undefined}>
          <path
            d="M33 55Q35 32 54 30Q66 30 55 38Q48 41 48 27 M33 125Q35 148 54 150Q66 150 55 142Q48 139 48 153M48 90Q102 58 145 90Q102 122 48 90Z"
            stroke={gold}
            fill="none"
          />
          <path
            d="M60 90Q96 32 142 68Q119 42 105 45M60 90Q96 148 142 112Q119 138 105 135"
            fill="none"
            stroke="#bb9163"
            strokeWidth="2"
          />
          <path d="M41 90L52 83 63 90 52 97Z" fill={gold} />
          <rect
            x="99"
            y="3"
            width="51"
            height="12"
            rx="3"
            fill={gold}
            stroke="#652c24"
          />
          <path d="M105 6H144M105 11H144" stroke="#ad7949" strokeWidth="2" />
        </g>
      ))}
      <ellipse
        cx="240"
        cy="100"
        rx="119"
        ry="55"
        fill="#001a26"
        opacity=".46"
      />
      <ellipse
        cx="240"
        cy="90"
        rx="122"
        ry="61"
        fill="none"
        stroke="#f0ac53"
        strokeWidth="3"
      />
      <ellipse
        cx="240"
        cy="90"
        rx="116"
        ry="55"
        fill="none"
        stroke={ivory}
        strokeDasharray="2 6"
        strokeWidth="2"
      />
      <path
        d="M156 90Q181 90 207 58Q240 98 273 58Q299 90 324 90Q295 90 240 132Q182 90 156 90Z"
        stroke={gold}
        strokeWidth="6"
        fill="none"
      />
      {[
        [156, 90],
        [207, 58],
        [240, 132],
        [324, 90],
      ].map(([x, y], i) => (
        <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
          <circle cy="3" r="25" fill="#623c35" />
          <circle r="24" fill={velvet} stroke={gold} strokeWidth="3" />
          <circle
            r="19"
            fill="none"
            stroke="#cf8b56"
            strokeWidth="3"
            strokeDasharray="6 4"
          />
          {i === 3 ? (
            <g className="mahi-visit">
              <circle
                r="22"
                fill={'url(#' + cushion + ')'}
                stroke="#ffcddb"
                strokeWidth="2"
              />
              <circle cx="-6" r="3.5" fill={ivory} />
              <circle cx="6" r="3.5" fill={ivory} />
              <path
                d="M-16-7Q-11-18 2-17"
                stroke="white"
                fill="none"
                strokeLinecap="round"
                strokeWidth="3"
              />
            </g>
          ) : (
            <g transform="scale(1.1)">
              <Gem pad={false} letter="" conflict={false} />
            </g>
          )}
          <g transform="translate(16 -16)">
            <path
              className="mahi-lustre"
              d="M0-11L2-2 10 0 2 2 0 11-2 2-10 0-2-2Z"
              fill="#fffbe6"
            />
          </g>
        </g>
      ))}
      <rect x="212" y="163" width="56" height="17" rx="6" fill={gold} />
      <path d="M225 171H255" stroke="#895830" strokeWidth="4" />
    </>
  );
}
