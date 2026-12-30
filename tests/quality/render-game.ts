import type { GameId } from '../../lib/games/ids';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadGame } from '../../components/learning/games/load';
import { allLevels } from '../../lib/games/engine';

// Render the same SVG components with Bun. Playwright transforms imported
// JSX into locator data, which the React server renderer cannot interpret.
const id = process.argv[2] as GameId;
const { game, Scene } = await loadGame(id);
const levels = game.design
  ? [...allLevels(game), game.design]
  : allLevels(game);
const frames = levels.flatMap((level) =>
  (['none', 'try-again', 'solved'] as const).map((outcome) => {
    const setup = outcome === 'solved' ? level.solution : level.start;
    const verdict = game.evaluate(level, setup);
    const key = level.id + '-' + outcome;
    return renderToStaticMarkup(
      createElement(
        'svg',
        { id: key, viewBox: '0 0 480 260', width: 480, height: 260 },
        createElement(Scene, {
          level,
          setup,
          outcome,
          supported: outcome === 'try-again',
          misconception:
            outcome === 'try-again' && !verdict.ok
              ? verdict.misconception
              : null,
          onSet: () => {},
        }),
      ),
      { identifierPrefix: key },
    );
  }),
);
process.stdout.write(frames.join(''));
