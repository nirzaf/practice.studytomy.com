import { createFileRoute, notFound } from '@tanstack/react-router';
import { Cards } from '@/components/Playground';
import { activities, groups } from '@/lib/discover';
import { loadHomeTopics } from '@/src/server/home-topics.functions';
import { seo } from '@/lib/seo/metadata';
import { itemListJsonLd } from '@/lib/seo/jsonld';
export const Route = createFileRoute('/discover/$slug')({
  loader: async ({ params }) => {
    const path = '/discover/' + params.slug;
    const page = groups(activities(await loadHomeTopics())).get(path);
    if (!page) throw notFound();
    return { ...page, path };
  },
  head: ({ loaderData: p }) => {
    if (!p) return {};
    const description =
      'Explore ' +
      p.title +
      ' on Studytomy. ' +
      p.items
        .slice(0, 2)
        .map((a) => a.year + ' ' + a.subject + ' · ' + a.topic)
        .join(', ') +
      '. Free practice with feedback.';
    return seo({
      title: p.title + ' | Studytomy Practice',
      description,
      path: p.path,
      jsonLd: itemListJsonLd({
        idSuffix: 'activities',
        name: p.title,
        path: p.path,
        description,
        items: p.items.map((a) => ({ name: a.title, path: a.url })),
      }),
    });
  },
  component: function DiscoveryPage() {
    const { title, items } = Route.useLoaderData();
    return (
      <div className="play-page">
        <nav aria-label="Breadcrumb">
          <a href="/">Explore</a> / {title}
        </nav>
        <h1>{title}</h1>
        <p>
          Try these activities for free. You can ask for help as you practise.
        </p>
        <section>
          <Cards items={items} />
        </section>
      </div>
    );
  },
});
