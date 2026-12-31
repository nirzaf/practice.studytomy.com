/** Explicit evidence register for Pearson's public Science Award, NOT the full programme. */
import { readFile, writeFile } from 'node:fs/promises';
import { fileLearningRepository } from '../lib/iprimary/files';
const catalogue = await fileLearningRepository(
  'content/iprimary',
  'public',
).load();
const source = 'records/pearson-science-award-scope.csv';
const output = 'records/pearson-science-award-mappings.csv';
const ranges = (await readFile(source, 'utf8')).trim().split('\n').slice(1);
const result: string[][] = [
  [
    'award',
    'issue',
    'official_id',
    'source_year_reference',
    'printed_pages',
    'mapping_state',
    'game_id',
    'evidence_boundary',
  ],
];
const seen = new Set<string>();
const info = (code: string): [string, string, string] => {
  if (code.startsWith('12.'))
    return [
      'source-linked subset; independent review pending',
      'circuit-town',
      'Series-loop, power, appliance, safety and specimen tests; guidance breadth incomplete.',
    ];
  if (code.startsWith('15.'))
    return [
      'source-linked subset; independent review pending',
      'skykeepers',
      'Solar-system, rotation, shadows and model-history tasks; guidance breadth incomplete.',
    ];
  if (['7.1', '7.2', '7.3', '7.4', '7.5', '7.8'].includes(code))
    return [
      'source-linked subset; independent review pending',
      'pulse-courier',
      code === '7.2'
        ? 'Water transport explained/assessed in lesson; only oxygen/nutrients in dispatch game.'
        : 'Original circulation route and pulse-evidence lesson and tests; detailed respiratory-system coverage excluded.',
    ];
  const other: Record<string, string> = {
    '1': 'meadow-web',
    '6': 'bloom-valley',
    '10': 'undo-machine',
    '16': 'sky-sea-rescue',
  };
  const candidate = other[code.split('.')[0]];
  return candidate
    ? [
        'unreviewed cross-year candidate',
        candidate,
        'Topic overlap at a different catalogue year is not a verified grade or objective match.',
      ]
    : [
        'unreviewed',
        '',
        'No claim of game coverage; exact objective and any candidate require review.',
      ];
};
for (const row of ranges) {
  const fields = row.match(/"([^"]*)"/g)?.map((s) => s.slice(1, -1));
  if (!fields || fields.length !== 6)
    throw Error('Invalid assessment scope row');
  const [award, issue, range, grade, pages, count] = fields;
  const bounds = /^(\d+)\.(\d+)–(\d+)\.(\d+)$/.exec(range);
  if (
    !bounds ||
    bounds[1] !== bounds[3] ||
    Number(bounds[4]) - Number(bounds[2]) + 1 !== Number(count)
  )
    throw Error('Invalid identifier range: ' + range);
  for (let i = Number(bounds[2]); i <= Number(bounds[4]); i++) {
    const key = bounds[1] + '.' + i;
    if (seen.has(key)) throw Error('Duplicate objective ' + key);
    seen.add(key);
    const mapping = info(key);
    if (mapping[1]) {
      const lesson = catalogue
        .allLessons()
        .find(
          (e) =>
            e.board === 'edexcel-iprimary' &&
            e.lesson.blocks.some(
              (b) => b.kind === 'game' && b.gameId === mapping[1],
            ),
        );
      if (!lesson) throw Error('Missing candidate game: ' + mapping[1]);
      if (
        mapping[0].startsWith('source-linked') &&
        String(lesson.gradeLevel) !== grade
      )
        throw Error('Reviewed source year no longer matches: ' + mapping[1]);
    }
    result.push([award, issue, key, grade, pages, ...mapping]);
  }
}
if (seen.size !== 110)
  throw Error(
    'Science Award Issue 2 expects exactly 110 unique numbered entries.',
  );
const csv =
  result
    .map((row) => row.map((s) => '"' + s.replaceAll('"', '""') + '"').join(','))
    .join('\n') + '\n';
if (process.argv.includes('--check')) {
  if ((await readFile(output, 'utf8')).replaceAll('\r\n', '\n') !== csv)
    throw Error(
      'Stale Science Award mapping inventory. Run bun scripts/build-pearson-science-award-map.ts.',
    );
} else await writeFile(output, csv);
console.log(
  '110 unique award-assessable identifiers; ' +
    result.filter((r) => r[5].startsWith('source-linked')).length +
    ' source-linked subset mappings; none independently verified.',
);
