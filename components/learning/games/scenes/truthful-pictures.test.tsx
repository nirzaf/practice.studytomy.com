import { describe, expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import type { GameId } from '@/lib/games/ids';
import type { Setup } from '@/lib/games/types';
import type { Session } from '@/lib/games/engine';
import { allLevels } from '@/lib/games/engine';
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
  const level = allLevels(game).find((item) => item.id === levelId);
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
      const mark = Number(svg.match(/M212 ([\d.]+)h182/)?.[1]);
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
});
