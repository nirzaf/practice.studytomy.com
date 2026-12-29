import { useEffect, useMemo, useState } from 'react';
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
} from 'lucide-react';
import {
  activities,
  collectionPath,
  findActivities,
  fields,
  land,
  slug,
  type Activity,
  type Filters,
} from '@/lib/discover';
import { sync, useProfile } from '@/lib/progress/account';
import type { HomeLibraryTopic } from '@/src/server/home-topics.functions';
import { nextSteps } from '@/lib/progress/insights';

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
            : a.type === 'Assessment'
              ? BookOpen
              : a.subject === 'Science'
                ? FlaskConical
                : Calculator;
        const id = slug(a.type + '-' + a.id);
        const saved = profile.rows.some(
          (r) => r.kind === 'bookmark' && r.id === id && r.data.active,
        );
        return (
          <article className="activity" key={id} data-kind={a.type}>
            <div className="flex items-center gap-3">
              <span className="play-icon">
                <Icon size={25} />
              </span>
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
            <h3>
              <a href={land(a)}>
                <Mark title={a.title} q={q} />
              </a>
            </h3>
            <p>
              {a.board} · {a.type} · {a.difficulty}
              {a.count ? ' · ' + a.count + ' questions' : ''}
              {a.duration ? ' · ' + a.duration : ''}
            </p>
            <footer>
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
  const results = useMemo(() => findActivities(all, filters), [all, filters]);
  const q = filters.q ?? '',
    searching = !!q || fields.some((k) => filters[k]);
  const games = all.filter((a) => a.type === 'Game');
  const values = (field: (typeof fields)[number]) =>
    [...new Set(all.flatMap((a) => a[field]).filter(Boolean))].sort();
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
  const jump = (a?: Activity) => {
    if (a) location.assign(a.url);
  };
  const suggestions = focus && !!q && results.length > 0;
  const [mix, setMix] = useState(['L01', 'L19']);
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
              disabled={!ready}
              type="search"
              role="combobox"
              aria-label="Search topics, games and objectives"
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
                if (e.key === 'Escape') show(false);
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
                    {a.title} · {a.type}
                  </li>
                ))}
            </ul>
          </div>
          <div className="play-actions">
            <a href={games[0]?.url}>
              <Gamepad2 />
              Play a game
            </a>
            <button
              onClick={() => jump(all[Math.floor(Math.random() * all.length)])}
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
      <div className="filter-bar">
        <div>
          {['Fractions', 'Electricity', 'Water cycle', 'Angles'].map((t) => (
            <button key={t} onClick={() => change({ q: t })}>
              {t}
            </button>
          ))}
        </div>
        <details>
          <summary>
            <SlidersHorizontal size={17} />
            Filters
          </summary>
          <div className="filter-options">
            {fields.map((k) => (
              <label key={k}>
                {k === 'format'
                  ? 'Question type'
                  : k === 'type'
                    ? 'Activity type'
                    : k}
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
            <h2 aria-live="polite">{results.length} activities found</h2>
            <button disabled={!ready} onClick={() => change({})}>
              Clear search and filters
            </button>
          </div>
          {!results.length && <p>Try a shorter word or clear a filter.</p>}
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
            <div className="play-actions">
              {(['subject', 'year', 'board'] as const).flatMap((field) =>
                values(field).map((v) => (
                  <a key={field + v} href={collectionPath(field, v)}>
                    {v}
                  </a>
                )),
              )}
              <a href="/discover/type-practice">Maths practice sets</a>
              <a href="/discover/type-questions">Maths and science questions</a>
              <a href="/learn">Learning library</a>
              <a href="/curriculum">Year 5 Maths Learning Studio</a>
            </div>
          </section>
          <section id="games">
            <div className="play-title">
              <h2>Games to play</h2>
              <a href="/discover/type-game">All games →</a>
            </div>
            <Cards items={games.slice(0, 3)} />
          </section>
          <section>
            <h2>Good places to start</h2>
            <Cards
              items={[
                all[0],
                ...all.filter((a) => a.type === 'Questions').slice(0, 2),
              ]}
            />
          </section>
          <section>
            <h2>Recently added games</h2>
            <Cards
              items={games.filter((g) =>
                ['key-keepers', 'orbit-station', 'bone-workshop'].includes(
                  g.id,
                ),
              )}
            />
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
