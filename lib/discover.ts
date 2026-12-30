import { curriculumManifest as manifest } from './curriculum/manifest';
import { BOARD_SHORT_LABELS, parseCurriculumBoards } from './iprimary/boards';
import type { HomeLibraryTopic } from '../src/server/home-topics.functions';
export const fields = [
  'subject',
  'year',
  'board',
  'topic',
  'difficulty',
  'type',
  'format',
  'duration',
] as const;
export type Filters = Partial<Record<(typeof fields)[number] | 'q', string>>;
export type Activity = {
  id: string;
  title: string;
  subject: string;
  year: string;
  board: string;
  boards: string[];
  topic: string;
  difficulty: string;
  type: string;
  format: string[];
  duration: string;
  count: number;
  url: string;
  words: string;
  xp: string;
  /** For games: which game, and its place in the order games were added. */
  game?: string;
  added?: number;
  /** For games: what the learner sets out to do, in one sentence. */
  mission?: string;
};
export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
export const land = (a: Activity) => '/discover/' + slug(a.type + '-' + a.id);
export function activities(topics: readonly HomeLibraryTopic[]) {
  const rows: Activity[] = [];
  const maths = {
    subject: 'Maths',
    year: 'Year 5',
    board: 'Edexcel',
    boards: ['Edexcel'],
    difficulty: 'Standard',
    duration: '',
    xp: 'Session XP',
  };
  for (const l of manifest.lessons) {
    const unit = manifest.units.find((u) => u.id === l.unitId)!;
    const topic = unit.title;
    rows.push({
      ...maths,
      id: l.id,
      title: l.title,
      topic,
      type: 'Practice',
      count: 12,
      format: ['Generated questions', 'Interactive models'],
      duration: l.practiceMinutes + ' min',
      xp: 'Up to 165 XP',
      url: '/practice/' + l.id + '?mode=independent',
      words: [
        l.id,
        unit.id,
        l.shortDescription,
        manifest.strands.find((s) => s.id === unit.strandId)?.title,
        ...l.objectiveIds,
        ...l.references.flatMap((r) => r.officialCodes ?? []),
      ].join(' '),
    });
  }
  for (const a of manifest.assessments)
    rows.push({
      ...maths,
      id: a.routeKey,
      title: a.title,
      topic: a.title.split(' assessment')[0],
      type: 'Assessment',
      count: a.slots.length,
      format: ['Assessment'],
      url: '/assessment/' + a.routeKey,
      words: a.slots.map((s) => s.objectiveId).join(' '),
      xp: 'Marks',
    });
  for (const t of topics) {
    const boardLabels = (t.boards?.length ? t.boards : [t.board]).map(
      (b) => BOARD_SHORT_LABELS[b],
    );
    const base = {
      id: t.id,
      title: t.title,
      topic: t.unitTitle,
      subject: t.subjectId.charAt(0).toUpperCase() + t.subjectId.slice(1),
      year: 'Year ' + t.gradeLevel,
      board: boardLabels[0] ?? 'Edexcel',
      boards: boardLabels,
      difficulty: 'Core',
      duration: '',
      words: [
        t.strand,
        t.id,
        ...t.objectiveCodes,
        t.keywords,
        t.objectivePreview,
      ].join(' '),
    };
    // Lessons live on as game pages; the lesson checks are part of each game page.
    if (!t.game) continue;
    const page = '/games/' + t.game.id;
    if (t.questions)
      rows.push({
        ...base,
        type: 'Questions',
        count: t.questions,
        format: t.formats,
        url: page + '#practise',
        xp: 'Lesson checks',
      });
    if (t.game)
      rows.push({
        ...base,
        id: t.game.id,
        title: t.game.title,
        type: 'Game',
        count: 0,
        format: ['Game'],
        url: page + '#play',
        words: [base.words, t.title, t.game.mission, t.game.words].join(' '),
        xp: 'Game XP',
        game: t.game.id,
        added: t.game.added,
        mission: t.game.mission,
      });
  }
  return rows;
}
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/mathematics|\bmath\b/g, 'maths')
    .replace(/practis/g, 'practic')
    .replace(/times tables?/g, 'multiplication')
    .replace(/\b(grade|stage|class)\s*/g, 'year ')
    .replace(/electric circuits?/g, 'electricity')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Small words that say nothing about what a learner wants to find. */
const STOP = new Set(
  'a an the and or of to in on for with how what why when where which who do does did is are was be can i me my we about some any this that it its into show find want learn learning lesson lessons topic topics activity activities please'.split(
    ' ',
  ),
);

/** Everyday words a child or parent might type, and the curriculum words they mean. */
const ALIASES: Readonly<Record<string, readonly string[]>> = {
  space: ['solar', 'planet', 'planets', 'earth', 'moon', 'sun', 'orbit'],
  planets: ['solar', 'planet', 'orbit'],
  stars: ['sun', 'solar', 'star'],
  body: ['skeleton', 'bones', 'muscles', 'organs', 'human'],
  bones: ['skeleton', 'bone'],
  animals: ['animal', 'living', 'habitat', 'habitats', 'vertebrates'],
  sound: ['vibration', 'vibrations', 'pitch', 'volume', 'sounds'],
  heat: ['temperature', 'thermal', 'insulator', 'warm'],
  push: ['force', 'forces', 'pushes'],
  pull: ['force', 'forces', 'pulls'],
  force: ['push', 'pull', 'friction', 'forces'],
  circuit: ['electricity', 'circuits'],
  electric: ['electricity', 'circuit'],
  shadow: ['shadows', 'light'],
  mirror: ['mirrors', 'reflection', 'reflect', 'light'],
  rainbow: ['light', 'colour', 'spectrum'],
  times: ['multiplication', 'multiply'],
  sums: ['addition', 'add'],
  plus: ['addition', 'add'],
  minus: ['subtraction', 'subtract'],
  takeaway: ['subtraction', 'subtract'],
  sharing: ['division', 'divide'],
  divide: ['division'],
  percent: ['percentage', 'percentages'],
  shapes: ['shape', 'polygon', 'polygons', 'solids'],
  clock: ['time', 'clocks'],
  money: ['money', 'coins'],
  weather: ['water', 'rain', 'evaporation'],
  rocks: ['rock', 'soil', 'materials'],
  dissolve: ['dissolving', 'solution', 'mixture'],
  mixing: ['mixture', 'mixtures', 'separating'],
  flowers: ['flower', 'plants', 'petals'],
  trees: ['tree', 'plants'],
  day: ['night', 'earth', 'sun'],
  night: ['day', 'earth', 'dark'],
  dark: ['light', 'night'],
  toys: ['toy', 'moving'],
};

/** How many single-letter slips we forgive: none for short words, more for long ones. */
const slips = (word: string) => (word.length < 4 ? 0 : word.length < 8 ? 1 : 2);

/** Damerau–Levenshtein distance, giving up once it passes `limit`. */
export function distance(a: string, b: string, limit = 2): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        value = Math.min(value, prev2[j - 2] + 1);
      row.push(value);
      best = Math.min(best, value);
    }
    if (best > limit) return limit + 1;
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
}

/** Turns a search into its terms, pulling out a year such as “year 1”. */
export function parseQuery(raw: string) {
  let q = norm(raw.slice(0, 100));
  let year: string | undefined;
  const found = /\b(?:year|y|grade)\s*(13|12|11|10|[1-9])\b/.exec(q);
  if (found) {
    year = 'Year ' + found[1];
    q = (q.slice(0, found.index) + ' ' + q.slice(found.index + found[0].length))
      .replace(/\s+/g, ' ')
      .trim();
  }
  const words = q.split(' ').filter(Boolean);
  const terms = words.filter((w) => !STOP.has(w));
  return { q, year, terms: terms.length ? terms : words };
}

type Index = {
  title: string;
  text: string;
  titleWords: string[];
  words: string[];
};
const indexes = new WeakMap<Activity, Index>();
function indexOf(a: Activity): Index {
  let index = indexes.get(a);
  if (!index) {
    let text = norm(
      [
        a.title,
        a.topic,
        a.words,
        a.year,
        a.board,
        ...a.boards,
        a.subject,
        a.type,
        ...a.format,
      ].join(' '),
    );
    if (/evaporat|condensat|precipitat/.test(text)) text += ' water cycle';
    if (/circuit/.test(text)) text += ' electricity';
    const title = norm(a.title);
    index = {
      title,
      text,
      titleWords: title.split(' '),
      words: [...new Set(text.split(' '))],
    };
    indexes.set(a, index);
  }
  return index;
}

/** How well one search term matches a list of words: exact, start, alias or slip. */
function termScore(term: string, words: readonly string[], weight: number) {
  if (words.includes(term)) return 4 * weight;
  if (term.length >= 3 && words.some((w) => w.startsWith(term)))
    return 3 * weight;
  const singular = term.replace(/(ies|es|s)$/, (m) => (m === 'ies' ? 'y' : ''));
  if (singular.length >= 3 && words.some((w) => w.startsWith(singular)))
    return 3 * weight;
  if (/^\d+$/.test(term)) return 0;
  if (ALIASES[term]?.some((alias) => words.includes(alias))) return 2 * weight;
  const limit = slips(term);
  if (
    limit &&
    words.some((w) => w.length >= 4 && distance(term, w, limit) <= limit)
  )
    return weight;
  return 0;
}

function matchesBoardFilter(
  activityBoards: readonly string[],
  filterValue: string,
) {
  const parsed = parseCurriculumBoards(filterValue);
  const wanted = parsed.length
    ? parsed.map((board) => BOARD_SHORT_LABELS[board])
    : filterValue
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
  if (!wanted.length) return true;
  return activityBoards.some((board) => wanted.includes(board));
}

export function findActivities(rows: Activity[], filters: Filters) {
  const { q, year, terms } = parseQuery(filters.q ?? '');
  return rows
    .flatMap((a) => {
      if (
        fields.some(
          (k) =>
            filters[k] &&
            (k === 'format'
              ? !a.format.includes(filters[k]!)
              : k === 'board'
                ? !matchesBoardFilter(a.boards, filters[k]!)
                : a[k] !== filters[k]),
        )
      )
        return [];
      if (year && a.year !== year) return [];
      if (!q) return [{ a, score: 0 }];
      if (!terms.length) return [{ a, score: 1 }];
      const index = indexOf(a);
      const phrase = terms.join(' ');
      let score =
        index.title === phrase
          ? 100
          : index.title.startsWith(phrase)
            ? 60
            : index.title.includes(phrase)
              ? 40
              : index.text.includes(phrase)
                ? 15
                : 0;
      for (const term of terms) {
        const inTitle = termScore(term, index.titleWords, 2);
        const found = inTitle || termScore(term, index.words, 1);
        if (!found) return [];
        score += found;
      }
      // Games and lessons that a learner can start straight away come first on a tie.
      if (a.type === 'Game') score += 0.5;
      return [{ a, score }];
    })
    .sort((a, b) => b.score - a.score)
    .map((r) => r.a);
}

/** Suggests a corrected search when nothing matches, such as “magnets” for “magnits”. */
export function didYouMean(rows: Activity[], raw: string): string | null {
  const { terms } = parseQuery(raw);
  if (!terms.length) return null;
  const vocabulary = new Set<string>();
  for (const a of rows)
    for (const w of norm(a.title + ' ' + a.topic).split(' '))
      if (w.length >= 3 && !STOP.has(w)) vocabulary.add(w);
  let changed = false;
  const fixed = terms.map((term) => {
    if (vocabulary.has(term)) return term;
    // One more slip than the search itself forgives, so a suggestion can help.
    const limit = slips(term) + 1;
    let best = term;
    let bestDistance = limit + 1;
    for (const w of vocabulary) {
      const d = distance(term, w, limit);
      if (d < bestDistance || (d === bestDistance && w.length < best.length)) {
        best = w;
        bestDistance = d;
      }
    }
    if (bestDistance > limit) return term;
    changed = true;
    return best;
  });
  const suggestion = fixed.join(' ');
  return changed && findActivities(rows, { q: suggestion }).length
    ? suggestion
    : null;
}

/** Readable names for the filter menus and the chips that show them. */
export const fieldLabels: Readonly<Record<(typeof fields)[number], string>> = {
  subject: 'Subject',
  year: 'Year',
  board: 'Curriculum',
  topic: 'Topic',
  difficulty: 'Level',
  type: 'Activity type',
  format: 'Question type',
  duration: 'Time',
};

/** The newest games first: a higher `added` number means a later game. */
export const newestGames = (rows: readonly Activity[]) =>
  rows
    .filter((a) => a.type === 'Game')
    .slice()
    .sort((a, b) => (b.added ?? 0) - (a.added ?? 0));

/** A short, varied list: the first item from each group, in turn. */
export function variety<T>(
  items: readonly T[],
  key: (item: T) => string,
  count: number,
) {
  const seen = new Map<string, T[]>();
  for (const item of items) {
    const k = key(item);
    seen.set(k, [...(seen.get(k) ?? []), item]);
  }
  const out: T[] = [];
  for (let round = 0; out.length < count; round++) {
    let added = false;
    for (const list of seen.values())
      if (list[round] && out.length < count) {
        out.push(list[round]);
        added = true;
      }
    if (!added) break;
  }
  return out;
}

export const collectionPath = (field: string, value: string) =>
  '/discover/' + (field === 'year' ? '' : field + '-') + slug(value);
const collectionTitles: Record<string, string> = {
  Practice: 'Year 5 maths practice sets',
  Questions: 'Maths and science questions',
  Game: 'Maths and science games',
  Assessment: 'Year 5 maths assessments',
  Cambridge: 'Cambridge Primary maths and science activities',
  Edexcel: 'Edexcel maths and science activities',
  'Sri Lankan National Syllabus':
    'Sri Lankan National Syllabus maths and science activities',
  Maths: 'Maths practice and games',
  Science: 'Science practice and games',
  English: 'English practice and games',
};
export function groups(rows: Activity[]) {
  const map = new Map<string, { title: string; items: Activity[] }>();
  for (const row of rows) {
    map.set(land(row), {
      title:
        row.type === 'Assessment' ? row.title : row.title + ' · ' + row.type,
      items: [row],
    });
    for (const field of ['subject', 'year', 'board', 'type'] as const) {
      const values = field === 'board' ? row.boards : [row[field]];
      for (const value of values) {
        const path = collectionPath(field, value);
        if (!map.has(path))
          map.set(path, {
            title:
              collectionTitles[value] ??
              value + ' maths and science activities',
            items: [],
          });
        map.get(path)!.items.push(row);
      }
    }
  }
  return map;
}
