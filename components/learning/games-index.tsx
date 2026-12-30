import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SyllabusSelector } from '@/components/SyllabusSelector';
import { GameCover } from './games/game-cover';
import { BOARD_SHORT_LABELS } from '@/lib/iprimary/boards';
import {
  filterGamePagesByBoards,
  gameHref,
  groupAnchor,
  type GamePage,
} from '@/lib/iprimary/game-pages';
import { CURRICULUM_BOARDS, type CurriculumBoard } from '@/lib/iprimary/schema';
import { toggleSyllabus, useSyllabusPreference } from '@/lib/progress/syllabus';

/** All games, grouped by year and subject, each with its cover. */
export function GamesIndex({
  pages,
  initialBoards = [],
}: {
  pages: readonly GamePage[];
  initialBoards?: readonly CurriculumBoard[];
}) {
  const saved = useSyllabusPreference();
  const [urlOverride, setUrlOverride] = useState<
    readonly CurriculumBoard[] | null
  >(initialBoards.length ? initialBoards : null);
  const selectedBoards = urlOverride ?? saved.boards;

  const counts = useMemo(() => {
    const out: Partial<Record<CurriculumBoard, number>> = {};
    for (const board of CURRICULUM_BOARDS) {
      out[board] = filterGamePagesByBoards(pages, [board]).length;
    }
    return out;
  }, [pages]);

  const filteredPages = useMemo(
    () => filterGamePagesByBoards(pages, selectedBoards),
    [pages, selectedBoards],
  );

  const groups = useMemo(() => {
    const map = new Map<string, GamePage[]>();
    for (const page of filteredPages)
      map.set(page.group, [...(map.get(page.group) ?? []), page]);
    return map;
  }, [filteredPages]);

  const updateUrl = (next: readonly CurriculumBoard[]) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    params.delete('board');
    if (next.length) params.set('syllabus', next.join(','));
    else params.delete('syllabus');
    const query = params.toString();
    window.history.replaceState(
      window.history.state,
      '',
      query ? `/games?${query}` : '/games',
    );
  };

  const handleToggle = (board: CurriculumBoard) => {
    const next = toggleSyllabus(selectedBoards, board);
    setUrlOverride(null);
    saved.setBoards(next);
    updateUrl(next);
  };

  const handleClear = () => {
    setUrlOverride(null);
    saved.clear();
    updateUrl([]);
  };

  return (
    <div className="play-page">
      <p className="eyebrow">Free learning games</p>
      <h1 tabIndex={-1}>Science, maths and English games</h1>
      <p>
        Each game has a story, eight levels and a bonus mission. Choose your
        syllabus or pick a year to start.
      </p>
      <SyllabusSelector
        selected={selectedBoards}
        onToggle={handleToggle}
        onClear={handleClear}
        counts={counts}
        totalCount={pages.length}
        visibleCount={filteredPages.length}
        itemLabel="games"
      />
      {groups.size > 0 && (
        <nav aria-label="Years and subjects" className="play-actions">
          {[...groups.keys()].map((group) => (
            <a key={group} href={'#' + groupAnchor(group)}>
              {group}
            </a>
          ))}
        </nav>
      )}
      {filteredPages.length === 0 ? (
        <div className="play-panel play-empty">
          <p>No games match the selected syllabus yet.</p>
          <button type="button" className="play-primary" onClick={handleClear}>
            Show all games
          </button>
        </div>
      ) : (
        [...groups].map(([group, items]) => (
          <section
            key={group}
            id={groupAnchor(group)}
            aria-labelledby={groupAnchor(group) + '-title'}
          >
            <h2 id={groupAnchor(group) + '-title'}>{group}</h2>
            <div className="play-grid">
              {items.map((page) => (
                <article
                  className="activity"
                  data-kind="Game"
                  key={page.gameId}
                >
                  <h3>
                    <a href={gameHref(page.gameId)}>
                      <GameCover game={page.gameId} />
                      <span data-tomy-avoid="label">{page.title}</span>
                    </a>
                  </h3>
                  <strong data-tomy-avoid>{page.unitTitle}</strong>
                  <p data-tomy-avoid>{page.mission}</p>
                  <ul
                    data-tomy-avoid
                    className="syllabus-tags"
                    aria-label="Aligned syllabuses"
                  >
                    {page.boards.map((board) => (
                      <li key={board}>{BOARD_SHORT_LABELS[board]}</li>
                    ))}
                  </ul>
                  <footer data-tomy-avoid>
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
        ))
      )}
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
