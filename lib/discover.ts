import { curriculumManifest as manifest } from './curriculum/manifest';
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
  topic: string;
  difficulty: string;
  type: string;
  format: string[];
  duration: string;
  count: number;
  url: string;
  words: string;
  xp: string;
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
    const base = {
      id: t.id,
      title: t.title,
      topic: t.unitTitle,
      subject: t.subjectId.charAt(0).toUpperCase() + t.subjectId.slice(1),
      year: 'Year ' + t.gradeLevel,
      board: t.board === 'cambridge-primary' ? 'Cambridge' : 'Edexcel',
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
    if (t.questions)
      rows.push({
        ...base,
        type: 'Questions',
        count: t.questions,
        format: t.formats,
        url: '/learn/' + t.path + '#practise',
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
        url: '/learn/' + t.path + '#play',
        words: base.words + ' ' + t.title + ' ' + t.game.mission,
        xp: 'Game XP',
      });
  }
  return rows;
}
const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/mathematics/g, 'maths')
    .replace(/times tables?/g, 'multiplication')
    .replace(/\b(grade|stage)\s*/g, 'year ')
    .replace(/electric circuits?/g, 'electricity')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
function near(a: string, b: string) {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    a.slice(i + 1) === b.slice(i) ||
    a.slice(i) === b.slice(i + 1) ||
    (a[i] === b[i + 1] &&
      a[i + 1] === b[i] &&
      a.slice(i + 2) === b.slice(i + 2))
  );
}
const tokens = new WeakMap<Activity, string>();
export function findActivities(rows: Activity[], filters: Filters) {
  const q = norm((filters.q ?? '').slice(0, 100));
  return rows
    .flatMap((a) => {
      if (
        fields.some(
          (k) =>
            filters[k] &&
            (k === 'format'
              ? !a.format.includes(filters[k]!)
              : a[k] !== filters[k]),
        )
      )
        return [];
      if (!q) return [{ a, score: 0 }];
      let text = tokens.get(a);
      if (!text) {
        text = norm(
          [
            a.title,
            a.topic,
            a.words,
            a.year,
            a.board,
            a.subject,
            a.type,
            ...a.format,
          ].join(' '),
        );
        if (/evaporat|condensat|precipitat/.test(text)) text += ' water cycle';
        if (/circuit/.test(text)) text += ' electricity';
        tokens.set(a, text);
      }
      const title = norm(a.title);
      let score =
        title === q ? 100 : title.includes(q) ? 40 : text.includes(q) ? 15 : 0;
      for (const term of q.split(' ')) {
        if (title.includes(term)) score += 6;
        else if (text.includes(term)) score += 3;
        else if (term.length > 3 && text.split(' ').some((w) => near(term, w)))
          score++;
        else return [];
      }
      return [{ a, score }];
    })
    .sort((a, b) => b.score - a.score)
    .map((r) => r.a);
}
export const collectionPath = (field: string, value: string) =>
  '/discover/' + (field === 'year' ? '' : field + '-') + slug(value);
const collectionTitles: Record<string, string> = {
  Practice: 'Year 5 maths practice sets',
  Questions: 'Maths and science questions',
  Game: 'Maths and science games',
  Assessment: 'Year 5 maths assessments',
  Cambridge: 'Cambridge Primary science activities',
  Edexcel: 'Edexcel maths and science activities',
  Maths: 'Maths practice and games',
  Science: 'Science practice and games',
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
      const path = collectionPath(field, row[field]);
      if (!map.has(path))
        map.set(path, {
          title:
            collectionTitles[row[field]] ??
            row[field] + ' maths and science activities',
          items: [],
        });
      map.get(path)!.items.push(row);
    }
  }
  return map;
}
