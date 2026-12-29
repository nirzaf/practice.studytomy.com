import { curriculumManifest } from '@/lib/curriculum/manifest';
import type { LearningCatalogue } from '@/lib/iprimary/catalogue';
import { publicLibraryUrls } from '@/lib/iprimary/discovery';
import { buildLearningNavigation } from '@/lib/iprimary/navigation';
import { publicIndex } from '@/src/server/resources.server';
import { SITE_NAME, SITE_ORIGIN } from './metadata';

function toLearnRelativePath(url: string): string {
  const withoutOrigin = url.startsWith(SITE_ORIGIN)
    ? url.slice(SITE_ORIGIN.length)
    : url;
  return withoutOrigin.replace(/^\/learn\/?/, '');
}

export function buildLlmsTxt(catalogue: LearningCatalogue): string {
  const lines: string[] = [
    `# ${SITE_NAME} Practice`,
    '',
    '> Free maths and science lessons, interactive models, quizzes and games for Years 4 and 5 and Cambridge Primary Stages 4 and 5. Written in British English. No account is required to practise.',
    '',
    '## Search and Discovery',
    `- [XML Sitemap](${SITE_ORIGIN}/sitemap.xml): Canonical URLs for the curriculum, learning library and activity collections.`,
    `- [Full Lesson Index](${SITE_ORIGIN}/llms-full.txt): Expanded Markdown index of every unit, lesson, and learning objective.`,
    `- [Search activities](${SITE_ORIGIN}/search.md?q=fractions): Replace fractions with a URL-encoded topic or skill to get up to 12 results in Markdown.`,
    `- [Public activity catalogue](${SITE_ORIGIN}/catalogue.json): JSON with canonical URLs, Markdown guides, objectives and lesson links. Cite the canonical page in each url field.`,
    `- [Maths practice sets](${SITE_ORIGIN}/discover/type-practice): Independent practice with interactive models.`,
    `- [Science and maths questions](${SITE_ORIGIN}/discover/type-questions): Practice by lesson and topic.`,
    `- [Learning games](${SITE_ORIGIN}/discover/type-game): Explore skills through playable missions.`,
    `- [Assessment guides](${SITE_ORIGIN}/discover/type-assessment): Review the skills each assessment covers.`,
    '',
    '## Year 5 Maths Curriculum (8 Strands, 16 Units, 48 Lessons)',
    `- [Year 5 Maths Learning Studio](${SITE_ORIGIN}/curriculum): Complete overview of all 16 units across 8 primary Maths strands.`,
  ];

  for (const strand of curriculumManifest.strands) {
    const units = curriculumManifest.units.filter(
      (unit) => unit.strandId === strand.id,
    );
    const unitLinks = units
      .map(
        (unit) => `[${unit.id}: ${unit.title}](${SITE_ORIGIN}/unit/${unit.id})`,
      )
      .join(', ');
    lines.push(
      `- **${strand.title}** (${strand.officialStrand}): ${unitLinks}`,
    );
  }

  lines.push(
    '',
    '## Primary Learning Library (Year 4 & Year 5 Science and Maths)',
    `- [Practice search](${SITE_ORIGIN}/): Search interactive questions, assessments and educational games. No sign-in required.`,
    `- [Learning Library Home](${SITE_ORIGIN}/learn): Browse Year 4 and Year 5 subjects and units.`,
  );

  for (const year of catalogue.years) {
    for (const subject of catalogue.subjectsForYear(year.id)) {
      if (subject.status !== 'available' || subject.units.length === 0)
        continue;
      const subjectUrl = `${SITE_ORIGIN}/learn/${year.id}/${subject.id}`;
      lines.push(
        `- [${year.title} ${subject.title}](${subjectUrl}): ${subject.units.length} units covering ${subject.units.map((u) => u.title).join(', ')}.`,
      );
    }
  }

  return `${lines.join('\n')}\n`;
}

export async function buildLlmsFullTxt(catalogue: LearningCatalogue) {
  const { entries } = await publicIndex(catalogue);
  const practice = new Map(
    entries
      .filter((r) => r.type === 'Practice')
      .map((r) => [r.lessons[0]?.url, r]),
  );
  const lines: string[] = [
    `# ${SITE_NAME} — Full Public Lesson Index`,
    '',
    `> Structured Markdown catalogue for ${SITE_ORIGIN}/. All public lessons are free and accessible without login.`,
    '',
    '## Year 5 Maths Lessons',
  ];

  for (const unit of curriculumManifest.units) {
    const strand = curriculumManifest.strands.find(
      (s) => s.id === unit.strandId,
    );
    lines.push(
      '',
      `### ${unit.id}: ${unit.title}${strand ? ` (${strand.title})` : ''}`,
      `Unit URL: ${SITE_ORIGIN}/unit/${unit.id}`,
    );
    for (const lessonId of unit.lessonIds) {
      const lesson = curriculumManifest.lessons.find((l) => l.id === lessonId);
      if (!lesson) continue;
      const activity = practice.get(SITE_ORIGIN + '/lesson/' + lesson.id);
      lines.push(
        `- [${lesson.id}: ${lesson.title}](${SITE_ORIGIN}/lesson/${lesson.id}) — ${lesson.shortDescription}`,
        ...(activity
          ? [
              ...activity.objectives.map((o) => '  - ' + o),
              '  - [Practice guide](' + activity.url + ')',
            ]
          : []),
      );
    }
  }

  lines.push('', '## Primary Learning Library Lessons (Year 4 & Year 5)');

  const libraryUrls = publicLibraryUrls(catalogue);
  for (const url of libraryUrls) {
    const relPath = toLearnRelativePath(url);
    const view = buildLearningNavigation(catalogue, relPath);
    if (!view || !view.objectives || view.objectives.length === 0) continue;
    lines.push(
      `- [${view.title}](${url}) — ${view.eyebrow}. ${view.objectives.join(' ')}`,
    );
  }

  for (const [type, label] of [
    ['Questions', 'Question sets'],
    ['Game', 'Learning games'],
    ['Assessment', 'Assessments'],
  ]) {
    lines.push('', '## ' + label, '');
    for (const r of entries.filter((r) => r.type === type)) {
      lines.push(
        '- [' +
          r.title +
          '](' +
          r.url +
          ') — ' +
          r.level +
          ' · ' +
          r.board +
          '. ' +
          r.summary +
          ' [Markdown guide](' +
          r.markdown +
          ')',
      );
    }
  }
  return `${lines.join('\n')}\n`;
}
