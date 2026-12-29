import { ArrowRight } from 'lucide-react';
import { GuidePicture } from './games/guides';
import {
  gameHref,
  groupAnchor,
  type GamePage,
} from '@/lib/iprimary/game-pages';

/** All games, grouped by year and subject, each with its guide character. */
export function GamesIndex({ pages }: { pages: readonly GamePage[] }) {
  const groups = new Map<string, GamePage[]>();
  for (const page of pages)
    groups.set(page.group, [...(groups.get(page.group) ?? []), page]);
  return (
    <div className="play-page" data-learning-ready="true">
      <p className="eyebrow">Free learning games</p>
      <h1 tabIndex={-1}>Science and maths games</h1>
      <p>
        Each game has a story, eight levels and a bonus mission. Pick a year to
        start.
      </p>
      <nav aria-label="Years and subjects" className="play-actions">
        {[...groups.keys()].map((group) => (
          <a key={group} href={'#' + groupAnchor(group)}>
            {group}
          </a>
        ))}
      </nav>
      {[...groups].map(([group, items]) => (
        <section
          key={group}
          id={groupAnchor(group)}
          aria-labelledby={groupAnchor(group) + '-title'}
        >
          <h2 id={groupAnchor(group) + '-title'}>{group}</h2>
          <div className="play-grid">
            {items.map((page) => (
              <article className="activity" data-kind="Game" key={page.gameId}>
                <div className="flex items-center gap-3">
                  <span className="play-icon" data-art>
                    <GuidePicture game={page.gameId} />
                  </span>
                  <strong>{page.unitTitle}</strong>
                </div>
                <h3>
                  <a href={gameHref(page.gameId)}>{page.title}</a>
                </h3>
                <p>{page.mission}</p>
                <footer>
                  <span>{page.lessonTitle}</span>
                  <a
                    href={gameHref(page.gameId) + '#play'}
                    aria-label={'Play now: ' + page.title}
                  >
                    Play now <ArrowRight size={17} aria-hidden="true" />
                  </a>
                </footer>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function GameMissing() {
  return (
    <div className="play-page">
      <h1 tabIndex={-1}>We couldn’t find that game</h1>
      <p>
        <a className="play-link" href="/games">
          See all games
        </a>
      </p>
    </div>
  );
}
