import { describe, expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import type { GameId } from '@/lib/games/ids';
import type { Setup } from '@/lib/games/types';
import type { Session } from '@/lib/games/engine';
import { allLevels } from '@/lib/games/engine';
import { landing } from '@/lib/games/enthalpy-hotel';
import { everySetup } from '@/tests/game-settings';
import { loadGame } from '../load';

/** Draws one level of a game with some of its settings changed. */
async function draw(
  id: GameId,
  levelId: string,
  changes: Setup = {},
  outcome: Session['outcome'] = 'none',
) {
  const { game, Scene } = await loadGame(id);
  const level = [
    ...allLevels(game),
    ...(game.design ? [game.design] : []),
  ].find((item) => item.id === levelId);
  if (!level) throw new Error(`${id} has no level ${levelId}`);
  return renderToStaticMarkup(
    <svg>
      <Scene
        level={level}
        setup={{ ...level.solution, ...changes }}
        outcome={outcome}
        misconception={null}
        onSet={() => {}}
      />
    </svg>,
  );
}
const count = (text: string, part: string) => text.split(part).length - 1;

describe('pictures agree with the model they stand for', () => {
  test('the heavier side of Bruno’s balance goes down', async () => {
    const tilt = async (weights: number) =>
      Number(
        (
          await draw(
            'workshop-measures',
            'y2me-big-box',
            { weights },
            weights === 4 ? 'solved' : 'try-again',
          )
        ).match(/rotate\((-?\d+) 215 92\)/)?.[1],
      );
    // The load is on the left, so turning anticlockwise lowers it.
    expect(await tilt(1)).toBeLessThan(0);
    expect(await tilt(7)).toBeGreaterThan(0);
    expect(await tilt(4)).toBe(0);
  });

  test('expedition supplies draws every crate it counts', async () => {
    for (const result of [0, 7, 36, 47, 61, 85, 100]) {
      const svg = await draw('expedition-supplies', 'es-choose-review', {
        result,
      });
      expect(count(svg, 'rx="2.5"')).toBe(result);
    }
  });

  test('every picnic bag is drawn', async () => {
    const bag = 'M-26-24h52l8 58H-34z';
    for (const bags of [0, 3, 10, 15])
      expect(
        count(await draw('picnic-sharing', 'ps-bags-of-five', { bags }), bag),
      ).toBe(bags);
  });

  test('the child reaches the height mark on the wall chart', async () => {
    for (const height of [104, 112, 119]) {
      const svg = await draw('growing-up-hollow', 'gu-height-chart', {
        height,
      });
      const mark = Number(svg.match(/M212 ([\d.]+)h\d+"/)?.[1]);
      const head = svg.match(/cx="248" cy="([\d.]+)" r="25"/)?.[1];
      // The head circle, with half of its outline, touches the line.
      expect(Math.abs(Number(head) - 25 - mark)).toBeLessThanOrEqual(2);
    }
  });

  test('a Sun that never rises stays below the horizon', async () => {
    const svg = await draw('season-wheel', 'sw-winter-days', {
      sunPath: 'never-rises',
    });
    const sun = Number(svg.match(/cx="240" cy="(\d+)" r="18"/)?.[1]);
    expect(sun - 18).toBeGreaterThan(196);
    expect(svg).toContain('below the horizon');
    expect(svg).not.toContain('Sun’s path');
  });

  test('a plucked string swings as one loop, and only the sound wave gains peaks', async () => {
    const { game } = await loadGame('sound-studio');
    const [level] = allLevels(game).filter((item) => item.mode === 'string');
    const high = await draw('sound-studio', level.id, {}, 'solved');
    const low = await draw(
      'sound-studio',
      level.id,
      { length: level.start.length },
      'try-again',
    );
    const loop = /M60 88Q[\d.]+ [\d.]+ [\d.]+ 88Q[\d.]+ [\d.]+ 60 88z/;
    expect(high).toMatch(loop);
    expect(low).toMatch(loop);
    const peaks = (svg: string) => {
      const ys = [
        ...(svg.match(/d="(M68\.0 [^"]+)"/)?.[1] ?? '').matchAll(
          /[ML][\d.]+ ([\d.]+)/g,
        ),
      ].map((point) => Number(point[1]));
      // A peak is each time the line climbs through its middle.
      return ys.filter((y, i) => i > 0 && y < 141.5 && ys[i - 1] >= 141.5)
        .length;
    };
    expect(peaks(high)).toBeGreaterThan(peaks(low));
  });

  test('every notice, right or wrong, stays inside the paper on Polly’s board', async () => {
    const { game } = await loadGame('noticeboard-studio');
    for (const level of allLevels(game))
      for (const setup of everySetup(game, level)) {
        const picture = await draw('noticeboard-studio', level.id, setup);
        const lines = [
          ...picture.matchAll(/<tspan x="52" y="([\d.]+)">([^<]*)</g),
        ];
        expect(lines.length).toBeGreaterThan(2);
        for (const [, y, text] of lines) {
          expect(Number(y)).toBeGreaterThan(48);
          expect(Number(y)).toBeLessThan(219);
          expect(text.length).toBeLessThan(75);
        }
      }
  });

  test('the forge and the lanterns light up only for a tested, correct answer', async () => {
    const id = 'clue-lanterns-l1';
    expect(await draw('clue-lanterns', id)).not.toContain('Every lantern');
    expect(await draw('clue-lanterns', id, {}, 'solved')).toContain(
      'Every lantern',
    );
    expect(await draw('sentence-forge', 'sentence-forge-l1')).not.toContain(
      'Forged!',
    );
  });

  test('the harbour lighthouse stands upright on a level base', async () => {
    const svg = await draw('spelling-harbour', 'spelling-harbour-l1');
    const tower =
      /d="M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)h([\d.]+)l(-?[\d.]+) (-?[\d.]+)z" fill="#ffffff"/.exec(
        svg,
      );
    expect(tower).not.toBeNull();
    const [left, base, topLeft, top, width, out, down] = tower!
      .slice(1)
      .map(Number);
    expect(top + down).toBe(base);
    expect(topLeft + width + out).toBe(-left);
  });

  test('the hedgerow picture follows every choice the learner makes', async () => {
    const id = 'hedgerow-homes';
    const { game } = await loadGame(id);
    const flat = (text: string) => text.replace(/<[^>]*>|\s/g, '');
    for (const level of allLevels(game)) {
      const pictures = new Set<string>();
      for (const control of game.controls(level, level.solution)) {
        if (control.kind !== 'choice') continue;
        for (const option of control.options) {
          const svg = await draw(id, level.id, { [control.key]: option.value });
          if (level.mode !== 'home')
            expect(flat(svg)).toContain(flat(option.label));
          if (control.key === 'spot')
            // Leave the words out: the drawing itself must change.
            pictures.add(svg.replace(/<text[\s\S]*?<\/text>/g, ''));
        }
        if (control.key === 'spot')
          expect(pictures.size).toBe(control.options.length);
      }
      for (const qty of [1, 4])
        expect(count(await draw(id, level.id, { qty }), 'scale(1.15)')).toBe(
          qty,
        );
    }
  });
});

test('the column board puts every digit under its own place', async () => {
  const { game, Scene } = await loadGame('parcel-post-office');
  for (const level of allLevels(game)) {
    const top = level.goal.a ?? level.goal.total;
    if (!('hundreds' in level.solution) || !top) continue;
    const svg = renderToStaticMarkup(
      <svg>
        <Scene
          level={level}
          setup={level.solution}
          outcome="solved"
          misconception={null}
          onSet={() => {}}
        />
      </svg>,
    );
    const at = (text: string) =>
      [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)</g)]
        .filter((found) => found[3] === text)
        .map((found) => Number(found[1]));
    const digits = [
      ...svg.matchAll(/<text x="([\d.]+)" y="104"[^>]*>(\d)</g),
    ].map((found) => ({ x: Number(found[1]), digit: found[2] }));
    expect(digits.map(({ digit }) => digit).join('')).toBe(String(top));
    const places = ['1s', '10s', '100s', '1000s'];
    digits.reverse().forEach(({ x }, i) => expect(at(places[i])).toContain(x));
  }
});

test('the plank strength test shows weights and bending, not water', async () => {
  const shown = async (material: string, outcome: 'none' | 'solved') =>
    (
      await draw('raincoat-workshop', 'rw-plank-test', { material }, outcome)
    ).replace(/<[^>]+>/g, '|');
  const tried = await shown('paper', 'solved');
  expect(tried).not.toMatch(/Soaked up|Runs off/);
  expect(tried).toContain('It stays flat');
  expect(tried).toContain('It bends!');
  expect(await shown('wood', 'solved')).not.toContain('It bends!');
  // Nothing bends before the learner runs the test.
  expect(await shown('paper', 'none')).not.toMatch(/bends|flat/);
});

test('a pictogram says that its numbers count pictures, not birds', async () => {
  const chart = await draw('birdwatch-chart', 'y2st-pictures-of-two');
  expect(chart).toMatch(/>Pictures</);
  expect(chart).toContain('Key: 1 picture = 2 birds');
});

describe('drawn solids match their names', () => {
  const polygons = (svg: string) =>
    [
      ...svg.matchAll(
        /<polygon points="([^"]+)" fill="#(?:e88|f4b|c96|f2b01e|d98|7fb5|4f8)/g,
      ),
    ].map((found) =>
      found[1].split(' ').map((point) => point.split(',').map(Number)),
    );
  const dashes = (svg: string) => svg.match(/stroke-dasharray="4 5"/g)!.length;

  test('Mira’s cube has a square front and shows all twelve edges', async () => {
    for (const levelId of ['angle-architects-l5', 'angle-architects-l8']) {
      const svg = await draw('angle-architects', levelId, { shape: 'cube' });
      const [front] = polygons(svg);
      const xs = front.map(([x]) => x);
      const ys = front.map(([, y]) => y);
      expect(Math.max(...xs) - Math.min(...xs)).toBe(
        Math.max(...ys) - Math.min(...ys),
      );
    }
  });

  test('every solid shows as many edges as it has', async () => {
    const edges = {
      cube: 12,
      cuboid: 12,
      'triangular-prism': 9,
      'square-pyramid': 8,
    };
    for (const [shape, total] of Object.entries(edges)) {
      const svg = await draw('angle-architects', 'angle-architects-l5', {
        shape,
      });
      const drawn = new Set(
        polygons(svg).flatMap((points) =>
          points.map((point, i) =>
            [point, points[(i + 1) % points.length]]
              .map((end) => end.join())
              .sort()
              .join(' '),
          ),
        ),
      );
      expect(drawn.size + dashes(svg)).toBe(total);
    }
  });

  test('Tilly’s cube has a square front', async () => {
    const svg = await draw('turning-tile-yard', 'y2sh-cube');
    expect(svg).toMatch(/<rect x="157" y="92" width="96" height="96"/);
  });
});

test('Aster’s flag stands on its own number', async () => {
  for (const [levelId, flags] of [
    ['hundreds-observatory-l3', [600, 640, 700]],
    ['hundreds-observatory-l6', [600, 700, 800, 900]],
    ['hundreds-observatory-r3', [400, 470, 500]],
  ] as const)
    for (const flag of flags) {
      const svg = await draw('hundreds-observatory', levelId, { flag });
      const [, x] = svg.match(
        /<g transform="translate\(([\d.]+) 150\)"><path d="M0 0V-56"/,
      )!;
      const [, tick] = svg.match(
        new RegExp(`<text x="([\\d.]+)" y="186"[^>]*>${flag}</text>`),
      )!;
      expect(Number(tick)).toBeCloseTo(Number(x), 3);
    }
});

test('a quilt that is not shared equally looks unequal', async () => {
  for (const sizes of ['even', 'uneven'])
    for (const pieces of [2, 3, 4, 5]) {
      const svg = await draw('quilt-quarters', 'y2fr-equal-review', {
        pieces,
        sizes,
      });
      const widths = [...svg.matchAll(/width="([\d.]+)" height="165"/g)].map(
        (found) => Number(found[1]),
      );
      expect(widths).toHaveLength(pieces);
      const ratio = Math.max(...widths) / Math.min(...widths);
      if (sizes === 'even') expect(ratio).toBeCloseTo(1, 6);
      else expect(ratio).toBeGreaterThan(1.8);
    }
});

test('planks and window panes are drawn to the same scale as the gap', async () => {
  const width = (svg: string, part: string) =>
    Number(
      svg.match(new RegExp(`data-part="${part}"[^>]*? width="([\\d.]+)"`))![1],
    );
  for (const size of [60, 70, 80, 90, 100, 110]) {
    const svg = await draw('raincoat-workshop', 'rw-bridge', { size });
    expect(width(svg, 'plank') / width(svg, 'stream')).toBeCloseTo(size / 80);
  }
  for (const size of [20, 30, 40, 50, 60]) {
    const svg = await draw('raincoat-workshop', 'rw-window', { size });
    expect(width(svg, 'pane') / width(svg, 'opening')).toBeCloseTo(size / 40);
  }
});

test('a coat, towel, umbrella or cloth looks as long as its number', async () => {
  const stretch = (svg: string, part: string) =>
    Number(
      svg.match(
        new RegExp(`data-part="${part}"[^>]*scale\\(([\\d.]+) 1\\)`),
      )![1],
    );
  for (const [levelId, key, right, part] of [
    ['rw-tutorial', 'size', 30, 'coat'],
    ['rw-fix-coat', 'qty', 30, 'coat'],
    ['rw-purpose-review', 'size', 50, 'coat'],
    ['rw-bonus', 'size', 30, 'coat'],
    ['rw-improve-review', 'qty', 50, 'cover'],
  ] as const)
    for (const size of [30, 40, 50]) {
      const svg = await draw('raincoat-workshop', levelId, { [key]: size });
      expect(stretch(svg, part)).toBeCloseTo(size / right);
    }
  for (const size of [5, 10, 20]) {
    const svg = await draw('raincoat-workshop', 'rw-guided', { size });
    const [a, b] = [
      ...svg.matchAll(/data-part="square"[^>]*? width="([\d.]+)"/g),
    ].map((found) => Number(found[1]));
    expect(b / a).toBeCloseTo(size / 10);
  }
});

test('animals sorted into one case all stay inside it', async () => {
  const svg = await draw(
    'lotus-bend',
    'lotus-bend-l8',
    {
      entrance: 'F',
      yes: 'W',
      no: 'F',
    },
    'try-again',
  );
  const animals = [
    ...svg.matchAll(
      /data-part="sorted" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g,
    ),
  ].map((found) => found.slice(1).map(Number));
  expect(animals).toHaveLength(4);
  // All four land in the last case: 60 wide and 56 high, centred on 406.
  for (const [x, y, width, height] of animals) {
    expect(x).toBeGreaterThanOrEqual(376);
    expect(x + width).toBeLessThanOrEqual(436);
    expect(y).toBeGreaterThanOrEqual(172);
    expect(y + height).toBeLessThanOrEqual(220);
  }
  expect(new Set(animals.map(([x, y]) => `${x} ${y}`)).size).toBe(4);
});

test('a landing below zero has no second minus sign', () => {
  expect(landing(-19)).toBe('19 kJ below zero');
  expect(landing(6)).toBe('6 kJ above zero');
  expect(landing(0)).toBe('0 kJ at the desk');
});

test('ribbon, rope and answer bar share one scale', async () => {
  const svg = await draw('workshop-measures', 'y2me-ribbon-rope', {
    centimetres: 200,
  });
  const ribbon =
    2 * Number(svg.match(/data-part="ribbon" d="M55 86q64 -24 (\d+) 0/)![1]);
  const rope = Number(svg.match(/data-part="rope" d="M55 146h([\d.]+)/)![1]);
  const said = Number(
    svg.match(/width="([\d.]+)" height="22" data-part="said"/)![1],
  );
  expect(rope / ribbon).toBeCloseTo(90 / 200);
  expect(said).toBeCloseTo(ribbon);
});

test('a jumper is judged by warmth and a towel by soaking', async () => {
  const jumper = await draw('raincoat-workshop', 'rw-bonus', {}, 'solved');
  expect(jumper).toContain('cosy');
  expect(jumper).not.toContain('soaks through');
  const towel = await draw(
    'raincoat-workshop',
    'rw-purpose-review',
    {},
    'solved',
  );
  expect(towel).toContain('Soaks the water up');
  expect(towel).not.toContain('soaks through');
  const plastic = await draw(
    'raincoat-workshop',
    'rw-purpose-review',
    { material: 'plastic' },
    'try-again',
  );
  expect(plastic).toContain('Pushes the water around');
});

test('a rain design that fails never reads as dry', async () => {
  const cases: [string, Record<string, string | number>, string][] = [
    ['rw-shelter-build', { part2: 'wool' }, 'The supports bend!'],
    ['rw-shelter-build', { qty: 2 }, 'Too small: rain gets in!'],
    ['rw-shelter-build', { qty: 5 }, 'Dry, but too big!'],
    ['rw-shelter-build', { part1: 'cotton' }, 'Water soaks through!'],
    ['rw-improve-review', { part2: 'paper' }, 'The handle bends!'],
    ['rw-fix-coat', { part2: 'none' }, 'Dry, but chilly!'],
    ['rw-tutorial', { size: 10 }, 'Too small: rain gets in!'],
  ];
  for (const [id, change, words] of cases) {
    const svg = await draw('raincoat-workshop', id, change, 'try-again');
    expect(svg).toContain(words);
    expect(svg).not.toContain('runs off');
    expect(svg.includes('data-part="bent"')).toBe(words.includes('bend'));
  }
  for (const id of ['rw-shelter-build', 'rw-improve-review', 'rw-fix-coat']) {
    const svg = await draw('raincoat-workshop', id, {}, 'solved');
    expect(svg).toContain('Water runs off — dry!');
    expect(svg).not.toContain('data-part="bent"');
  }
});

test('a solved number line names the nearest ten', async () => {
  const svg = await draw('tens-harbour', 'th-line-review', {}, 'solved');
  expect(svg).toContain('48 is nearest to 50');
  expect(svg).not.toContain('Check the buoy');
});

test('a wrong answer does not get the right answer’s caption', async () => {
  const cases: [GameId, string, Setup, string][] = [
    ['sprout-station', 'ss-tutorial', { third: 'sealed' }, 'germinated!'],
    ['sprout-station', 'ss-tutorial', { third: 'wrapped' }, 'germinated!'],
    ['sprout-station', 'ss-dark-seeds', { third: 'hot-sill' }, 'germinated!'],
    ['garden-of-discovery', 'gd-seeds', { part: 'flesh' }, 'Growing!'],
    ['garden-of-discovery', 'gd-seeds', { part: 'skin' }, 'Growing!'],
    ['healthy-habits', 'hh-garden-run', { minutes: 0 }, 'beats faster'],
    [
      'parcel-post-office',
      'parcel-post-office-l4',
      { method: 'subtract-again' },
      'add back',
    ],
    [
      'carbon-tailor',
      'carbon-tailor-design',
      { socket: 1 },
      'Both nearer ends aligned',
    ],
    ['raincoat-workshop', 'rw-fix-coat', { part1: 'glass' }, 'runs off'],
  ];
  for (const [game, level, change, words] of cases) {
    expect(await draw(game, level, {}, 'solved')).toContain(words);
    expect(await draw(game, level, change, 'try-again')).not.toContain(words);
  }
});

test('a glass coat is refused for being stiff, not for soaking', async () => {
  const { game } = await loadGame('raincoat-workshop');
  const level = allLevels(game).find((item) => item.id === 'rw-fix-coat')!;
  const verdict = game.evaluate(level, { ...level.solution, part1: 'glass' });
  expect(verdict).toEqual({ ok: false, misconception: 'too-stiff' });
  expect(game.misconceptions['too-stiff']).toContain('cannot bend');
});
