import { createFileRoute, redirect } from '@tanstack/react-router';
import { Playground } from '@/components/Playground';
import { curriculumManifest } from '@/lib/curriculum/manifest';
import { resolveLegacyHomeRedirect } from '@/lib/routes';
import { itemListJsonLd } from '@/lib/seo/jsonld';
import { seo } from '@/lib/seo/metadata';
import { loadHomeTopics } from '@/src/server/home-topics.functions';

const homeTitle = 'Free Maths and Science Practice & Games | Studytomy';
const homeDescription =
  'Search Year 4 and 5 questions, practise maths, investigate science and play free educational games.';

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>) => ({
    ...Object.fromEntries(
      [
        'q',
        'subject',
        'year',
        'board',
        'topic',
        'type',
        'format',
        'difficulty',
        'duration',
      ].flatMap((k) =>
        search[k] ? [[k, String(search[k]).slice(0, 100)]] : [],
      ),
    ),
    ...(typeof search.lesson === 'string' ? { lesson: search.lesson } : {}),
    ...(typeof search.scene === 'string' || typeof search.scene === 'number'
      ? { scene: String(search.scene) }
      : {}),
    ...(typeof search.view === 'string' ? { view: search.view } : {}),
    ...(typeof search.autostart === 'string' ||
    typeof search.autostart === 'number' ||
    typeof search.autostart === 'boolean'
      ? { autostart: String(search.autostart) }
      : {}),
  }),
  beforeLoad: ({ search }) => {
    const legacy = resolveLegacyHomeRedirect(search);
    if (legacy) {
      throw redirect({
        to: legacy.to,
        params: { lessonId: legacy.lessonId },
        search: legacy.search,
        replace: true,
      });
    }
  },
  loader: async () => {
    const libraryTopics = await loadHomeTopics();
    return { libraryTopics };
  },
  head: () =>
    seo({
      title: homeTitle,
      description: homeDescription,
      path: '/',
      jsonLd: itemListJsonLd({
        idSuffix: 'units',
        name: 'Year 5 Maths Units',
        description: homeDescription,
        path: '/',
        items: curriculumManifest.units.map((unit) => ({
          name: `${unit.id}: ${unit.title}`,
          path: `/unit/${unit.id}`,
        })),
      }),
    }),
  component: HomeRoutePage,
});

function HomeRoutePage() {
  const { libraryTopics } = Route.useLoaderData();
  return (
    <Playground libraryTopics={libraryTopics} initial={Route.useSearch()} />
  );
}
