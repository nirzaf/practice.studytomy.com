import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Dices,
  FlaskConical,
  Gamepad2,
  Search,
  SlidersHorizontal,
  Star,
  Sparkles,
  Bookmark,
  X,
} from 'lucide-react';
import {
  activities,
  collectionPath,
  didYouMean,
  fieldLabels,
  findActivities,
  fields,
  land,
  newestGames,
  slug,
  variety,
  type Activity,
  type Filters,
} from '@/lib/discover';
import { sync, useProfile } from '@/lib/progress/account';
import { toggleSyllabus, useSyllabusPreference } from '@/lib/progress/syllabus';
import {
  BOARD_SHORT_LABELS,
  parseCurriculumBoards,
} from '@/lib/iprimary/boards';
import { CURRICULUM_BOARDS, type CurriculumBoard } from '@/lib/iprimary/schema';
import type { HomeLibraryTopic } from '@/src/server/home-topics.functions';
import { nextSteps } from '@/lib/progress/insights';
import { GameCover } from '@/components/learning/games/game-cover';
import { SyllabusSelector } from '@/components/SyllabusSelector';
import { isGameId } from '@/lib/games/ids';

function Mark({ title, q }: { title: string; q: string }) {
  const i = title.toLowerCase().indexOf(q.toLowerCase());
  return i < 0 || !q ? (
    title
  ) : (
    <>
      {title.slice(0, i)}
      <mark>{title.slice(i, i + q.length)}</mark>
      {title.slice(i + q.length)}
    </>
  );
}
export function Cards({ items, q = '' }: { items: Activity[]; q?: string }) {
  const profile = useProfile();
  return (
    <div className="play-grid">
      {items.map((a) => {
        const Icon =
          a.type === 'Game'
            ? Gamepad2
            : a.type === 'Assessment' || a.subject === 'English'
              ? BookOpen
              : a.subject === 'Science'
                ? FlaskConical
                : Calculator;
        const id = slug(a.type + '-' + a.id);
        const game = isGameId(a.game) ? a.game : undefined;
        const title = (
          <h3>
            <a href={land(a)}>
              {game && <GameCover game={game} />}
              <span data-tomy-avoid={game ? 'label' : undefined}>
                <Mark title={a.title} q={q} />
              </span>
            </a>
          </h3>
        );
        const saved = profile.rows.some(
          (r) => r.kind === 'bookmark' && r.id === id && r.data.active,
        );
        return (
          <article className="activity" key={id} data-kind={a.type}>
            {game && title}
            <div
              data-tomy-avoid={game ? true : undefined}
              className="flex items-center gap-3"
            >
              {!game && (
                <span className="play-icon">
                  <Icon size={25} />
                </span>
              )}
              <strong>
                {a.subject} · {a.year}
              </strong>
              {profile.account && (
                <button
                  aria-label={'Bookmark ' + a.title}
                  disabled={profile.busy}
                  aria-pressed={!!saved}
                  className="ml-auto p-3"
                  onClick={() =>
                    void sync('bookmark', [
                      { kind: 'bookmark', id, data: { active: !saved } },
                    ])
                  }
                >
                  <Bookmark fill={saved ? 'currentColor' : 'none'} />
                </button>
              )}
            </div>
            {!game && title}
            <p data-tomy-avoid={game ? true : undefined}>
              {a.boards.join(', ')} · {a.type} · {a.difficulty}
              {a.count ? ' · ' + a.count + ' questions' : ''}
              {a.duration ? ' · ' + a.duration : ''}
            </p>
            <footer data-tomy-avoid={game ? true : undefined}>
              <span>
                <Star size={16} fill="#f5c542" />
                {a.xp}
              </span>
              <a href={a.url}>
                {a.type === 'Game' ? 'Play now' : 'Start practice'}{' '}
                <ArrowRight size={17} />
              </a>
            </footer>
          </article>
        );
      })}
    </div>
  );
}
const examples = [
  'Fractions',
  'Solar system',
  'Multiplication',
  'Electricity',
  'Measuring angles',
  'States of matter',
];
function Companion() {
  return (
    <svg
      className="companion"
      aria-hidden="true"
      viewBox="0 0 310 254"
      fill="none"
    >
      <circle cx="158" cy="134" r="104" fill="#ddd7fb" />
      <path
        d="M16 165Q-12 248 180 167T272 67"
        stroke="white"
        strokeWidth="5"
        strokeDasharray="9 9"
      />
      <g
        stroke="#01304C"
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="round"
        transform="rotate(-10 156 120)"
      >
        <path d="M80 142q-39 6-45-35m197 27q32-6 31-53" />
        <path
          fill="#f5c542"
          d="M35 109q-26-1-19-20l8 2-3-15q7-10 17 10l5-10q14 6-8 33zm225-25q-26-22-13-33l10 9q0-35 12-29l3 24q23-9 12 10z"
        />
        <path d="M120 191l-14 24m83-24 20 20" />
        <path
          d="M111 214q-25-14-31 7l31 7zm94-2q25-22 34-2l-29 13z"
          fill="#F27B1F"
        />
        <path d="M155 60V37" />
        <circle cx="155" cy="28" r="11" fill="#F27B1F" />
        <rect x="72" y="58" width="163" height="144" rx="54" fill="#fff" />
        <rect x="88" y="78" width="131" height="82" rx="39" fill="#01304c" />
        <path
          d="M121 116q6-17 15 0m33 0q6-17 15 0m-40 15q9 12 18 0"
          stroke="white"
          strokeWidth="6"
        />
        <path d="M109 128h10m68 0h10" stroke="#f89668" strokeWidth="6" />
        <path
          d="M155 164l5 10 12 2-9 8 2 11-10-6-10 6 2-11-9-8 12-2z"
          fill="#f5c542"
          strokeWidth="3"
        />
      </g>
      <path
        fill="#F27B1F"
        d="M32 24l6 14 15 5-15 5-6 16-5-16-16-5 16-5zm244 134 6 16 17 6-17 5-6 17-6-17-16-5 16-6z"
      />
    </svg>
  );
}
export function Playground({
  libraryTopics,
  initial,
}: {
  libraryTopics: HomeLibraryTopic[];
  initial: Filters;
}) {
  const all = useMemo(() => activities(libraryTopics), [libraryTopics]);
  const [ready, mount] = useState(false);
  useEffect(() => mount(true), []);
  const [filters, set] = useState(initial),
    [limit, more] = useState(9),
    [index, select] = useState(-1),
    [focus, show] = useState(false),
    [example, rotate] = useState(0);
  const profile = useProfile();
  const savedSyllabus = useSyllabusPreference();
  const selectedSyllabuses = useMemo(
    () =>
      filters.board
        ? parseCurriculumBoards(filters.board)
        : savedSyllabus.boards,
    [filters.board, savedSyllabus.boards],
  );
  const scopedAll = useMemo(
    () =>
      selectedSyllabuses.length
        ? findActivities(all, { board: selectedSyllabuses.join(',') })
        : all,
    [all, selectedSyllabuses],
  );
  const syllabusCounts = useMemo(() => {
    const counts: Partial<Record<CurriculumBoard, number>> = {};
    for (const board of CURRICULUM_BOARDS) {
      counts[board] = findActivities(all, { board }).length;
    }
    return counts;
  }, [all]);
  const results = useMemo(
    () => findActivities(scopedAll, filters),
    [scopedAll, filters],
  );
  const q = filters.q ?? '',
    searching = !!q || fields.some((k) => filters[k]);
  const games = useMemo(
    () => scopedAll.filter((a) => a.type === 'Game'),
    [scopedAll],
  );
  const values = (field: (typeof fields)[number]) =>
    field === 'board'
      ? CURRICULUM_BOARDS.map((board) => BOARD_SHORT_LABELS[board]).filter(
          (label) => all.some((a) => a.boards.includes(label)),
        )
      : [...new Set(all.flatMap((a) => a[field]).filter(Boolean))].sort(
          field === 'year'
            ? (a, b) =>
                Number(a.replace(/\D+/g, '')) - Number(b.replace(/\D+/g, ''))
            : undefined,
        );
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => rotate((v) => (v + 1) % examples.length), 4200);
    return () => clearInterval(t);
  }, []);
  function change(next: Filters) {
    set(next);
    more(9);
    select(-1);
    const params = new URLSearchParams();
    for (const k of ['q', ...fields] as const)
      if (next[k]) params.set(k, next[k]!);
    history.replaceState(history.state, '', params.size ? '/?' + params : '/');
  }
  const handleToggleSyllabus = (board: CurriculumBoard) => {
    const next = toggleSyllabus(selectedSyllabuses, board);
    savedSyllabus.setBoards(next);
    if (filters.board) change({ ...filters, board: undefined });
  };
  const handleClearSyllabus = () => {
    savedSyllabus.clear();
    if (filters.board) change({ ...filters, board: undefined });
  };
  const jump = (a?: Activity) => {
    if (a) location.assign(a.url);
  };
  const suggestions = focus && !!q && results.length > 0;
  const [mix, setMix] = useState(['L01', 'L19']);
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // “/” jumps to the search box, as on many search sites.
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        e.key !== '/' ||
        e.metaKey ||
        e.ctrlKey ||
        target?.closest('input, textarea, select, [contenteditable="true"]')
      )
        return;
      e.preventDefault();
      box.current?.focus();
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);
  const newest = useMemo(() => newestGames(scopedAll), [scopedAll]);
  const fixed = useMemo(
    () => (q && !results.length ? didYouMean(scopedAll, q) : null),
    [scopedAll, q, results.length],
  );
  const active = fields.filter((k) => filters[k]);
  return (
    <div className="play-home">
      <section className="play-hero">
        <Companion />
        <div className="hero-copy">
          <span className="eyebrow">
            <Sparkles size={17} /> FREE LEARNING PLAYGROUND
          </span>
          <h1>
            What would you like to <em>practise</em> today?
          </h1>
          <p>Explore topics, solve challenges and play learning games.</p>
          <div className="play-search">
            <Search aria-hidden="true" size={24} />
            <input
              ref={box}
              disabled={!ready}
              type="search"
              role="combobox"
              aria-label="Search topics, games and objectives"
              aria-keyshortcuts="/"
              aria-autocomplete="list"
              aria-expanded={suggestions}
              aria-controls="play-suggestions"
              aria-activedescendant={
                suggestions && index >= 0 ? 'option-' + index : undefined
              }
              value={q}
              placeholder={'Try “' + examples[example] + '”'}
              onChange={(e) => change({ ...filters, q: e.target.value })}
              onFocus={() => show(true)}
              onBlur={() => show(false)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  // The first Escape only closes the list, keeping the search.
                  if (suggestions) e.preventDefault();
                  show(false);
                }
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                  e.preventDefault();
                  show(true);
                  select(
                    Math.max(
                      0,
                      Math.min(
                        4,
                        results.length - 1,
                        index + (e.key === 'ArrowDown' ? 1 : -1),
                      ),
                    ),
                  );
                }
                if (e.key === 'Enter')
                  jump(results[suggestions && index >= 0 ? index : 0]);
              }}
            />
            <button disabled={!results.length} onClick={() => jump(results[0])}>
              Start practising <ArrowRight size={18} />
            </button>
            <ul
              id="play-suggestions"
              role="listbox"
              aria-label="Suggested activities"
              hidden={!suggestions}
            >
              {suggestions &&
                results.slice(0, 5).map((a, i) => (
                  <li
                    key={a.url}
                    role="option"
                    id={'option-' + i}
                    aria-selected={i === index}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => jump(a)}
                  >
                    <span>
                      <Mark title={a.title} q={q} />
                    </span>
                    <small>
                      {a.type} · {a.subject} · {a.year}
                    </small>
                  </li>
                ))}
            </ul>
          </div>
          <div className="play-actions">
            <a href={newest[0]?.url ?? '/games'}>
              <Gamepad2 />
              Play a game
            </a>
            <button
              onClick={() => {
                const pool = scopedAll.length ? scopedAll : all;
                jump(pool[Math.floor(Math.random() * pool.length)]);
              }}
            >
              <Dices />
              Surprise me
            </button>
          </div>
          <small>
            No account needed. Sign in only if you want to save your progress.
          </small>
        </div>
      </section>
      <SyllabusSelector
        selected={selectedSyllabuses}
        onToggle={handleToggleSyllabus}
        onClear={handleClearSyllabus}
        counts={syllabusCounts}
        totalCount={all.length}
        visibleCount={scopedAll.length}
        itemLabel="activities"
      />
      <div className="filter-bar">
        <div>
          {['Fractions', 'Plants', 'Light', 'Forces', 'Electricity'].map(
            (t) => (
              <button key={t} onClick={() => change({ q: t })}>
                {t}
              </button>
            ),
          )}
        </div>
        <details>
          <summary>
            <SlidersHorizontal size={17} />
            Filters
          </summary>
          <div className="filter-options">
            {fields.map((k) => (
              <label key={k}>
                {fieldLabels[k]}
                <select
                  value={filters[k] ?? ''}
                  onChange={(e) => change({ ...filters, [k]: e.target.value })}
                >
                  <option value="">All</option>
                  {values(k).map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </details>
      </div>
      {searching ? (
        <section>
          <div className="play-title">
            <h2 aria-live="polite">
              {results.length}{' '}
              {results.length === 1 ? 'activity' : 'activities'} found
            </h2>
            <button disabled={!ready} onClick={() => change({})}>
              Clear search and filters
            </button>
          </div>
          {active.length > 0 && (
            <ul className="play-chips" aria-label="Active filters">
              {active.map((k) => (
                <li key={k}>
                  <button
                    aria-label={
                      'Remove filter ' + fieldLabels[k] + ': ' + filters[k]
                    }
                    disabled={!ready}
                    onClick={() => change({ ...filters, [k]: undefined })}
                  >
                    {fieldLabels[k]}: {filters[k]}{' '}
                    <X size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!results.length && (
            <div className="play-panel play-empty">
              {fixed ? (
                <p>
                  Did you mean{' '}
                  <button
                    className="play-link"
                    disabled={!ready}
                    onClick={() => change({ ...filters, q: fixed })}
                  >
                    {fixed}
                  </button>
                  ?
                </p>
              ) : (
                <p>Try a shorter word, check the spelling or clear a filter.</p>
              )}
              <p>Popular searches:</p>
              <div className="play-actions">
                {['Fractions', 'Plants', 'Light', 'Forces', 'Solar system'].map(
                  (t) => (
                    <button key={t} onClick={() => change({ q: t })}>
                      {t}
                    </button>
                  ),
                )}
              </div>
            </div>
          )}
          <Cards items={results.slice(0, limit)} q={q} />
          {results.length > limit && (
            <button
              className="play-primary mt-5"
              onClick={() => more(limit + 9)}
            >
              Show more activities
            </button>
          )}
        </section>
      ) : (
        <>
          {profile.account && profile.rows.length > 0 && (
            <section>
              <h2>Continue learning</h2>
              {nextSteps(profile.rows).map((a) => (
                <a className="play-link" key={a.href} href={a.href}>
                  {a.reason} →
                </a>
              ))}
            </section>
          )}
          <section id="challenges">
            <div className="play-title">
              <h2>Pick a challenge</h2>
              <a href="/discover/type-assessment">All assessments →</a>
            </div>
            <div className="play-grid challenges">
              <a href="/practice/L01?mode=independent&round=quick">
                <strong>01</strong>Quick five
                <small>5 whole number questions →</small>
              </a>
              <a href="/daily">
                <strong>★</strong>Daily challenge
                <small>5 fresh picks for today →</small>
              </a>
              <a href="/practice/L19?mode=independent&round=unlimited">
                <strong>∞</strong>Keep going
                <small>Practise at your own pace →</small>
              </a>
            </div>
            <details className="play-panel mt-4">
              <summary>Build a mixed challenge</summary>
              <div className="play-actions">
                {mix.map((id, i) => (
                  <select
                    key={i}
                    aria-label={'Topic ' + (i + 1)}
                    value={id}
                    onChange={(e) =>
                      setMix(mix.map((v, j) => (i === j ? e.target.value : v)))
                    }
                  >
                    {all
                      .filter((a) => a.type === 'Practice')
                      .map((a) => (
                        <option value={a.id} key={a.id}>
                          {a.title}
                        </option>
                      ))}
                  </select>
                ))}
                {mix[0] !== mix[1] ? (
                  <a
                    href={
                      '/practice/' + mix[0] + '?mode=independent&mix=' + mix[1]
                    }
                  >
                    Start mixed practice →
                  </a>
                ) : (
                  <span>Choose two different topics.</span>
                )}
              </div>
            </details>
          </section>
          <section id="subjects">
            <h2>Browse by subject, year or curriculum</h2>
            <div className="play-browse">
              {(
                [
                  ['Subjects', 'subject'],
                  ['Years', 'year'],
                  ['Curricula', 'board'],
                  ['Activity types', 'type'],
                ] as const
              ).map(([label, field]) => (
                <nav key={field} aria-label={label}>
                  <h3>{label}</h3>
                  <div className="play-actions">
                    {values(field).map((v) => (
                      <a key={v} href={collectionPath(field, v)}>
                        {v}
                      </a>
                    ))}
                  </div>
                </nav>
              ))}
              <nav aria-label="Courses">
                <h3>Courses</h3>
                <div className="play-actions">
                  <a href="/games">All games</a>
                  <a href="/curriculum">Year 5 Maths Learning Studio</a>
                </div>
              </nav>
            </div>
          </section>
          <section id="games">
            <div className="play-title">
              <h2>New games</h2>
              <a href="/games">All {games.length} games →</a>
            </div>
            <Cards items={newest.slice(0, 3)} />
          </section>
          <section>
            <h2>Good places to start</h2>
            <Cards
              items={variety(
                scopedAll.filter(
                  (a) => a.type === 'Practice' || a.type === 'Questions',
                ),
                (a) => a.subject + a.year,
                3,
              )}
            />
          </section>
          <section>
            <h2>Games for every year</h2>
            <Cards items={variety(newest.slice(3), (a) => a.year, 3)} />
          </section>
          <section className="play-panel">
            <h2>Ready for a course?</h2>
            <a className="play-link" href="https://lms.studytomy.com/">
              Visit Studytomy Portal →
            </a>
          </section>
        </>
      )}
    </div>
  );
}
