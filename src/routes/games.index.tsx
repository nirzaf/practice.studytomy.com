import { createFileRoute } from '@tanstack/react-router';
import { GamesIndex } from '@/components/learning/games-index';
import { gameHref } from '@/lib/iprimary/game-pages';
import { itemListJsonLd } from '@/lib/seo/jsonld';
import { seo } from '@/lib/seo/metadata';
import { loadGamePages } from '@/src/server/game-pages.functions';

export const Route = createFileRoute('/games/')({
  loader: async () => ({ pages: await loadGamePages() }),
  head: ({ loaderData }) =>
    seo({
      title: 'Free Science and Maths Learning Games | Studytomy',
      description:
        'Play free science, maths and English games for Year 1, Year 4, Year 5 and Sri Lanka Grade 7, each with a story, levels and a bonus mission.',
      path: '/games',
      jsonLd: [
        itemListJsonLd({
          idSuffix: 'games',
          name: 'Science, maths and English games',
          description:
            'Free learning games for Year 1, Year 4, Year 5 and Sri Lanka Grade 7.',
          path: '/games',
          items: (loaderData?.pages ?? []).map((page) => ({
            name: page.title,
            path: gameHref(page.gameId),
            description: page.mission,
          })),
        }),
      ],
    }),
  component: GamesRoute,
});

function GamesRoute() {
  return <GamesIndex pages={Route.useLoaderData().pages} />;
}
