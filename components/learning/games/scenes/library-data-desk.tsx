import type { Model3D, Solid } from '@/lib/three-d/model';
import { DAYS, KINDS } from '@/lib/games/library-data-desk';
import {
  Label,
  ink,
  list,
  type ModelProps,
  type SceneProps,
} from '../scene-kit';

const clamp = (value: unknown, min: number, max: number) =>
  Math.max(min, Math.min(max, Number(value) || 0));

const ROW_COLOURS = ['#c0392b', '#2e7d6b', '#7b5ea7'];

/** Bertie the badger librarian with glasses and a bow tie. */
function Bertie({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse
        cx="0"
        cy="30"
        rx="20"
        ry="26"
        fill="#3a3f4a"
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="0" cy="38" rx="12" ry="17" fill="#e8e4da" />
      <circle
        cx="0"
        cy="-2"
        r="19"
        fill="#e8e4da"
        stroke={ink}
        strokeWidth="2"
      />
      <path
        d="M-17 -12q7 -9 12 2l-4 24q-8 -8 -8 -26zM17 -12q-7 -9 -12 2l4 24q8 -8 8 -26z"
        fill="#3a3f4a"
      />
      <circle
        cx="-16"
        cy="-18"
        r="6"
        fill="#3a3f4a"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="16"
        cy="-18"
        r="6"
        fill="#3a3f4a"
        stroke={ink}
        strokeWidth="2"
      />
      <circle
        cx="-7"
        cy="-4"
        r="7"
        fill="none"
        stroke="#b8860b"
        strokeWidth="2.5"
      />
      <circle
        cx="7"
        cy="-4"
        r="7"
        fill="none"
        stroke="#b8860b"
        strokeWidth="2.5"
      />
      <line x1="0" y1="-5" x2="0" y2="-5" stroke="#b8860b" strokeWidth="2.5" />
      <circle cx="-7" cy="-4" r="2.2" fill={ink} />
      <circle cx="7" cy="-4" r="2.2" fill={ink} />
      <ellipse cx="0" cy="8" rx="5" ry="4" fill={ink} />
      <path
        d="M0 18l-13 -6v12zM0 18l13 -6v12z"
        fill="#c0392b"
        stroke={ink}
        strokeWidth="1.5"
      />
      <Label x={0} y={74} size={15}>
        Bertie
      </Label>
    </g>
  );
}

/** A little book picture for pictogram rows. */
function BookIcon({ x, y, colour }: { x: number; y: number; colour: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M0 -13q-9 -5 -17 -2v26q8 -3 17 2q9 -5 17 -2v-26q-8 -3 -17 2z"
        fill={colour}
        stroke={ink}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <line x1="0" y1="-13" x2="0" y2="13" stroke={ink} strokeWidth="2" />
    </g>
  );
}

function Shelves() {
  return (
    <>
      <rect width="480" height="260" fill="#f3e9d2" />
      <rect y="228" width="480" height="32" fill="#a67c44" />
      {list(3).map((shelf) => (
        <g key={shelf}>
          <rect
            x="14"
            y={26 + shelf * 62}
            width="58"
            height="6"
            fill="#7b5233"
          />
          {list(6).map((i) => (
            <rect
              key={i}
              x={17 + i * 9}
              y={2 + shelf * 62 + (i % 3) * 3}
              width="7"
              height={24 - (i % 3) * 3}
              fill={ROW_COLOURS[(i + shelf) % 3]}
              stroke={ink}
              strokeWidth="0.8"
            />
          ))}
        </g>
      ))}
      <Bertie x={436} y={146} />
    </>
  );
}

export function Scene({ level, setup, onSet }: SceneProps) {
  const g = level.goal;

  if (level.mode === 'chart' || level.mode === 'design-chart') {
    const rows: { label: string; pics: number; key: string }[] = [
      {
        label: String(g.labelA ?? 'Story books'),
        pics: clamp(setup.picsA, 0, 8),
        key: 'picsA',
      },
      {
        label: String(g.labelB ?? 'Comics'),
        pics: clamp(setup.picsB, 0, 8),
        key: 'picsB',
      },
    ];
    if ('picsC' in setup)
      rows.push({
        label: String(g.labelC ?? 'Wednesday'),
        pics: clamp(setup.picsC, 0, 8),
        key: 'picsC',
      });
    const isBar = g.kind === 'bar';
    return (
      <>
        <Shelves />
        <rect
          x="84"
          y="22"
          width="300"
          height="196"
          rx="10"
          fill="#fff8ec"
          stroke="#7b5233"
          strokeWidth="3"
        />
        <Label x={234} y={50} size={17}>
          {isBar ? 'Bar chart — books lent' : 'Pictogram — books lent'}
        </Label>
        {rows.map((row, index) => {
          const y = 92 + index * 52;
          return (
            <g key={row.key}>
              <Label x={176} y={y + 6} size={15} anchor="end">
                {row.label}
              </Label>
              {isBar ? (
                <>
                  {list(8).map((i) => (
                    <rect
                      key={i}
                      x={184 + i * 22}
                      y={y - 15}
                      width="20"
                      height="30"
                      fill={i < row.pics ? ROW_COLOURS[index] : '#efe3cb'}
                      stroke={ink}
                      strokeWidth="1.5"
                    />
                  ))}
                  <Label x={374} y={y + 6} size={15} anchor="end">
                    {`${row.pics}`}
                  </Label>
                </>
              ) : (
                list(row.pics).map((i) => (
                  <BookIcon
                    key={i}
                    x={198 + i * 23}
                    y={y}
                    colour={ROW_COLOURS[index]}
                  />
                ))
              )}
              <rect
                className="ls-game-touch"
                x="180"
                y={y - 20}
                width="196"
                height="42"
                fill="transparent"
                onClick={() => onSet(row.key, row.pics >= 8 ? 0 : row.pics + 1)}
              />
            </g>
          );
        })}
        <Label x={234} y={248} size={16}>
          {`Key: 1 ${isBar ? 'square' : 'picture'} = ${setup.scale} books`}
        </Label>
      </>
    );
  }

  if (level.mode === 'table' || level.mode === 'finale-table') {
    const finale = level.mode === 'finale-table';
    const rows: [string, string][] = finale
      ? [
          ['Monday', `${setup.monday} books`],
          ['Tuesday', `${setup.tuesday} books`],
          ['Wednesday', `${setup.wednesday} books`],
        ]
      : 'missing' in setup
        ? [
            ['Monday', 'on the slips'],
            ['Tuesday (missing)', `${setup.missing} books`],
            ['Two days together', `${setup.subtotal} books`],
          ]
        : [
            ['Monday', `${setup.monday} books`],
            ['Tuesday', `${setup.tuesday} books`],
            ['Total', `${setup.total} books`],
          ];
    const values = finale
      ? [
          clamp(setup.monday, 0, 40),
          clamp(setup.tuesday, 0, 40),
          clamp(setup.wednesday, 0, 40),
        ]
      : null;
    return (
      <>
        <Shelves />
        <rect
          x="92"
          y="26"
          width="284"
          height="188"
          rx="10"
          fill="#fff8ec"
          stroke="#7b5233"
          strokeWidth="3"
        />
        <Label x={234} y={56} size={17}>
          Lending table
        </Label>
        {rows.map(([label, value], index) => (
          <g key={label}>
            <rect
              x="112"
              y={72 + index * 44}
              width="244"
              height="38"
              fill={index % 2 ? '#f7ecd4' : '#fff8ec'}
              stroke="#b08954"
              strokeWidth="2"
            />
            <Label x={124} y={97 + index * 44} size={15} anchor="start">
              {label}
            </Label>
            <Label x={344} y={97 + index * 44} size={16} anchor="end">
              {value}
            </Label>
            {values && (
              <rect
                x="232"
                y={100 + index * 44}
                width={values[index] * 2.4}
                height="6"
                fill={ROW_COLOURS[index]}
              />
            )}
          </g>
        ))}
        <Label x={234} y={248} size={16}>
          {'most' in setup
            ? `Busiest day: ${DAYS[String(setup.most)] ?? setup.most}`
            : 'Add the rows for the total'}
        </Label>
      </>
    );
  }

  const scale = Number(g.scale) || 10;
  const data: [string, number][] = [
    [String(g.labelA), Number(g.booksA) || 0],
    [String(g.labelB), Number(g.booksB) || 0],
    [String(g.labelC), Number(g.booksC) || 0],
  ];
  const max = Math.max(...data.map(([, value]) => value), 1);
  return (
    <>
      <Shelves />
      <rect
        x="84"
        y="22"
        width="300"
        height="196"
        rx="10"
        fill="#fff8ec"
        stroke="#7b5233"
        strokeWidth="3"
      />
      <Label x={234} y={50} size={17}>
        {g.kind === 'bar'
          ? 'Bar chart — books lent'
          : `Pictogram · 1 picture = ${scale} books`}
      </Label>
      {data.map(([label, value], index) => {
        const y = 92 + index * 52;
        return (
          <g key={label}>
            <Label x={176} y={y + 6} size={15} anchor="end">
              {label}
            </Label>
            {g.kind === 'bar' ? (
              <>
                <rect
                  x="184"
                  y={y - 15}
                  width={(value / max) * 168}
                  height="30"
                  fill={ROW_COLOURS[index]}
                  stroke={ink}
                  strokeWidth="2"
                />
                <Label x={360} y={y + 6} size={15} anchor="end">
                  {`${value}`}
                </Label>
              </>
            ) : (
              list(Math.round(value / scale)).map((i) => (
                <BookIcon
                  key={i}
                  x={198 + i * 23}
                  y={y}
                  colour={ROW_COLOURS[index]}
                />
              ))
            )}
          </g>
        );
      })}
      <Label x={234} y={248} size={15}>
        {`Most: ${DAYS[String(setup.most)] ?? KINDS[String(setup.most)] ?? setup.most} · More: ${setup.difference} · Total: ${setup.total}`}
      </Label>
    </>
  );
}

export function model({ level, setup }: ModelProps): Model3D {
  const solids: Solid[] = [];
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    turn?: Solid['turn'],
  ) =>
    solids.push({ shape: 'box', at: [x, y, z], size: [w, h, d], color, turn });
  box(0, -0.12, 0, 5.6, 0.24, 3.4, '#a67c44');
  // Bookshelf behind the desk.
  box(-2.35, 1.1, -1.1, 0.9, 2.2, 0.35, '#7b5233');
  for (let shelf = 0; shelf < 3; shelf++)
    for (let i = 0; i < 5; i++)
      box(
        -2.62 + i * 0.14,
        0.55 + shelf * 0.62,
        -0.88,
        0.11,
        0.42,
        0.12,
        ROW_COLOURS[(i + shelf) % 3],
      );
  // Bertie at the desk.
  solids.push({
    shape: 'capsule',
    at: [2.3, 0.6, 0.7],
    size: [0.5, 1.2, 0.5],
    color: '#3a3f4a',
  });
  solids.push({
    shape: 'sphere',
    at: [2.3, 1.42, 0.7],
    size: [0.55, 0.55, 0.55],
    color: '#e8e4da',
  });
  box(2.3, 1.02, 0.42, 0.34, 0.16, 0.08, '#c0392b');
  // Desk.
  box(0.2, 0.32, 0.9, 2.6, 0.14, 0.9, '#7b5233');
  box(-0.9, 0.14, 0.9, 0.14, 0.3, 0.8, '#5d3d24');
  box(1.3, 0.14, 0.9, 0.14, 0.3, 0.8, '#5d3d24');

  const stack = (x: number, count: number, colour: string, unit = 0.16) => {
    const books = Math.max(0, Math.min(10, Math.round(count)));
    for (let i = 0; i < books; i++)
      box(x, 0.08 + i * unit, -0.35, 0.62, unit * 0.82, 0.45, colour, [
        0,
        (i % 3) * 4 - 4,
        0,
      ]);
  };

  if (level.mode === 'chart' || level.mode === 'design-chart') {
    stack(-1.1, clamp(setup.picsA, 0, 8), ROW_COLOURS[0]);
    stack(-0.25, clamp(setup.picsB, 0, 8), ROW_COLOURS[1]);
    if ('picsC' in setup) stack(0.6, clamp(setup.picsC, 0, 8), ROW_COLOURS[2]);
    const scale = clamp(setup.scale, 2, 10);
    for (let i = 0; i < scale; i++)
      box(-1.5 + i * 0.3, 0.5, 0.9, 0.22, 0.3, 0.3, '#f2b01e');
  } else if (level.mode === 'finale-table' || level.mode === 'table') {
    const values =
      level.mode === 'finale-table'
        ? [setup.monday, setup.tuesday, setup.wednesday]
        : 'missing' in setup
          ? [setup.missing, setup.subtotal, 10]
          : [setup.monday, setup.tuesday, setup.total];
    values.forEach((value, index) =>
      stack(-1.1 + index * 0.85, clamp(value, 0, 60) / 5, ROW_COLOURS[index]),
    );
  } else {
    const scale = Number(level.goal.scale) || 10;
    [level.goal.booksA, level.goal.booksB, level.goal.booksC].forEach(
      (value, index) =>
        stack(
          -1.1 + index * 0.85,
          (Number(value) || 0) / scale,
          ROW_COLOURS[index],
        ),
    );
    box(
      0.2,
      0.55,
      0.9,
      clamp(setup.difference, 0, 90) / 45,
      0.24,
      0.4,
      '#f2b01e',
    );
  }

  return {
    solids: solids.slice(0, 200),
    focus: [0, 0.85, 0],
    distance: 7.5,
    sky: '#f3e9d2',
    horizon: '#e6d3ac',
    lighting: 'studio',
  };
}
