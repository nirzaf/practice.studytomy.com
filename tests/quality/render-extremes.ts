import type { GameId } from '../../lib/games/ids';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadGame } from '../../components/learning/games/load';
import { allLevels } from '../../lib/games/engine';
import type { Setup } from '../../lib/games/types';

// Draw each level with its controls at their limits. A picture that looks
// right at the start and at the answer can still break on the way there.
const id = process.argv[2] as GameId;
const { game, Scene } = await loadGame(id);
const viewBox = game.sceneViewBox ?? '0 0 480 260';
const [, , wide, high] = viewBox.split(' ').map(Number);
const levels = game.design
  ? [...allLevels(game), game.design]
  : allLevels(game);
const frames: string[] = [];
for (const level of levels) {
  const limits = game
    .controls(level, level.start)
    .map((control) => [
      control.key,
      control.kind === 'choice'
        ? control.options.map((option) => option.value)
        : [control.min, control.max],
    ]) as [string, (string | number)[]][];
  const all = (at: 0 | -1): Setup => ({
    ...level.start,
    ...Object.fromEntries(limits.map(([key, values]) => [key, values.at(at)!])),
  });
  const setups = [
    all(0),
    all(-1),
    ...limits.flatMap(([key, values]) =>
      values.flatMap((value) => [
        { ...level.start, [key]: value },
        { ...level.solution, [key]: value },
      ]),
    ),
  ].map((setup) => game.settle?.(level, setup) ?? setup);
  const different = new Map(setups.map((s) => [JSON.stringify(s), s]));
  for (const [key, setup] of different)
    for (const outcome of ['none', 'try-again'] as const) {
      const verdict = game.evaluate(level, setup);
      frames.push(
        renderToStaticMarkup(
          createElement(
            'svg',
            {
              id: `${level.id}-${outcome} ${key}`,
              viewBox,
              width: 480,
              height: (480 * high) / wide,
            },
            createElement(Scene, {
              level,
              setup,
              outcome,
              supported: false,
              misconception:
                outcome === 'try-again' && !verdict.ok
                  ? verdict.misconception
                  : null,
              onSet: () => {},
            }),
          ),
          { identifierPrefix: `f${frames.length}` },
        ),
      );
    }
}
process.stdout.write(JSON.stringify(frames));
