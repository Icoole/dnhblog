import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

import { postQuery, postsQuery } from "@/lib/post-queries";
import { ArticleView } from "@/components/article-view";
import { SiteShell } from "@/components/site-chrome";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ context, params }) => {
    const [post] = await Promise.all([
      context.queryClient.ensureQueryData(postQuery("journal", params.slug)),
      context.queryClient.ensureQueryData(postsQuery("journal")),
    ]);
    if (!post) throw notFound();
    return post;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Unavailable — Daffodils Nexus Hub" },
          { name: "description", content: "This journal article is unavailable." },
          { property: "og:title", content: "Unavailable — Daffodils Nexus Hub" },
          { property: "og:description", content: "This journal article is unavailable." },
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    return {
      meta: [
        { title: `${loaderData.title} — The Wholeness Blog` },
        { name: "description", content: loaderData.excerpt },
        { property: "og:title", content: loaderData.title },
        { property: "og:description", content: loaderData.excerpt },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(loaderData.cover_image_url?.startsWith("https://")
          ? [
              { property: "og:image", content: loaderData.cover_image_url },
              { name: "twitter:image", content: loaderData.cover_image_url },
            ]
          : []),
      ],
    };
  },
  notFoundComponent: () => (
    <SiteShell>
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <h1 className="script-title text-4xl">Post not found</h1>
        <Link to="/" className="label-caps mt-6 inline-block text-xs text-primary">
          Back to the blog
        </Link>
      </div>
    </SiteShell>
  ),
  errorComponent: () => (
    <SiteShell>
      <p className="py-24 text-center text-muted-foreground">This journal article could not be loaded.</p>
    </SiteShell>
  ),
  component: PostPage,
});

function PostPage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(postQuery("journal", slug));
  const { data: related } = useSuspenseQuery(postsQuery("journal"));
  if (!data) return null;
  return (
    <SiteShell>
      <ArticleView post={data} related={related} area="journal" />
    </SiteShell>
  );
}
