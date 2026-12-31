import { expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { GAME_IDS } from '@/lib/games/ids';
import { allLevels } from '@/lib/games/engine';
import { equation } from '@/lib/games/meridian-relay';
import type { Setup } from '@/lib/games/types';
import { agree, logBase, minus, power } from '@/lib/games/words';
import { loadGame } from '../load';

test('one of something is never written as many', () => {
  expect(agree('1 rows with 2 trees')).toBe('1 row with 2 trees');
  expect(agree('1 right angles, 1 vertices')).toBe('1 right angle, 1 vertex');
  expect(agree('1 berries, 1 tens and 1 ones')).toBe(
    '1 berry, 1 ten and 1 one',
  );
  expect(agree('a isosceles triangle on a 80 cm board')).toBe(
    'an isosceles triangle on an 80 cm board',
  );
  expect(agree('one metres west, one links and one square metres')).toBe(
    'one metre west, one link and one square metre',
  );
  expect(agree('A eleven metre strip')).toBe('An eleven metre strip');
  expect(agree('It reads: “Fold the sheet.”.')).toBe(
    'It reads: “Fold the sheet.”',
  );
  // Screen readers often skip a hyphen, so descriptions get a minus sign.
  expect(agree('Required points: (-2, -3)')).toBe('Required points: (−2, −3)');
  // These numbers are not one, or the word is right as it is.
  for (const text of [
    '11 rows',
    '0.1 metres',
    '−1 degrees',
    '1/1 pieces',
    'Put 1 kg weights on the pan',
    '1 laid across',
    'a 180 g parcel',
    'one hundred and one beads',
    'twenty-one metres',
    'Sockets: A open, B open',
    // The learner's own sentence keeps its mistake, so it can be found.
    '“There is one foxes in the case.”',
  ])
    expect(agree(text)).toBe(text);
});

test('minus signs, powers and logarithms are set as in a textbook', () => {
  expect(minus('x > -4')).toBe('x > −4');
  expect(minus('(0, -4)')).toBe('(0, −4)');
  expect(minus('Mg-24 and 7-10')).toBe('Mg-24 and 7-10');
  expect(power(5, -4)).toBe('5⁻⁴');
  expect(power(10, 12)).toBe('10¹²');
  expect(logBase(10)).toBe('log₁₀');
});

test('a straight line is written as the lesson writes it', () => {
  expect(equation([1, -1])).toBe('y = x − 1');
  expect(equation([-1, 4])).toBe('y = −x + 4');
  expect(equation([-2, 0])).toBe('y = −2x');
  expect(equation([0, -3])).toBe('y = −3');
});

for (const id of GAME_IDS)
  test(`${id} reads correctly when a control is at its limits`, async () => {
    const { game, Scene } = await loadGame(id);
    const levels = game.design
      ? [...allLevels(game), game.design]
      : allLevels(game);
    for (const level of levels) {
      const setups: Setup[] = [level.start, level.solution];
      for (const control of game.controls(level, level.solution)) {
        const labels =
          control.kind === 'choice'
            ? [control.label, ...control.options.map((option) => option.label)]
            : [control.label];
        for (const label of labels)
          expect(label).not.toMatch(/(^|[\s(,=·:])-\d|\^|_\d/);
        const values =
          control.kind === 'choice'
            ? control.options.map((option) => option.value)
            : [control.min, control.min + control.step, control.max];
        for (const value of values)
          setups.push({ ...level.solution, [control.key]: value });
      }
      for (const setup of setups) {
        const spoken = agree(game.describe(level, setup));
        expect(spoken).not.toMatch(
          /°c|\.\.|[!?]\.|undefined|NaN|\b(?!capital|small)(\w+ \w+) \1\b/,
        );
        // One of something, a missing full stop, and “a eleven”.
        expect(spoken).not.toMatch(
          /\b(?:one|1) of them are\b|(?<![\w.,/−-])(?:one|1) (?:beads|centimetres|frames|links|metres|portions|ribs|seconds|squares|ticks|turns)\b|[a-z)] You [a-z]|[.?!]”\.|\b[Aa] (?:eight|eleven|equilateral|isosceles)\b/,
        );
        const svg = renderToStaticMarkup(
          <svg>
            <Scene
              level={level}
              setup={setup}
              outcome="none"
              misconception={null}
              onSet={() => {}}
            />
          </svg>,
        );
        for (const [text] of svg.matchAll(/<text[\s\S]*?<\/text>/g)) {
          const words = text.replace(/<[^>]*>/g, '');
          expect(agree(words)).toBe(words);
          // “No lining lining”: a label joined to its own last word.
          expect(words).not.toMatch(/\b(?!yum)([a-z]{3,}) \1\b/i);
          // A hyphen is not a minus sign, and powers are raised.
          expect(words).not.toMatch(/(^|[\s(,=·:])-\d|\^|_\d/);
        }
      }
    }
  });
