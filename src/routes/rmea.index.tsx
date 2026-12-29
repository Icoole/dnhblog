import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowRight, Briefcase, Feather, HeartHandshake, Sunrise } from "lucide-react";

import rmeaMark from "@/assets/rmea-mark.jpeg.asset.json";
import { ArticleLink } from "@/components/article-link";
import { PostCover } from "@/components/post-cover";
import { SiteShell } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";
import { postsQuery } from "@/lib/post-queries";

const lettersQuery = postsQuery("rmea");

const description =
  "Unfiltered letters on life as it really is — career, faith, family, fatigue and the small decisions that quietly shape a person.";

export const Route = createFileRoute("/rmea/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(lettersQuery),
  head: () => ({
    meta: [
      { title: "Realities with MAE — Daffodils Nexus Hub" },
      { name: "description", content: description },
      { property: "og:title", content: "Realities with MAE — Daffodils Nexus Hub" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: () => (
    <SiteShell>
      <p className="py-24 text-center text-muted-foreground">Realities with MAE could not be loaded.</p>
    </SiteShell>
  ),
  notFoundComponent: () => (
    <SiteShell>
      <p className="py-24 text-center text-muted-foreground">This page could not be found.</p>
    </SiteShell>
  ),
  component: RmeaPage,
});

const themes = [
  { icon: Sunrise, title: "Honest Beginnings", text: "Conversations that start where life actually is — not where it looks best." },
  { icon: Briefcase, title: "Work & Worth", text: "What ambition costs, what it gives back, and how to tell the difference." },
  { icon: Feather, title: "Faith in Ordinary Days", text: "Holding on to conviction when nothing dramatic is happening." },
  { icon: HeartHandshake, title: "People & Pressure", text: "Relationships, expectation, and the quiet art of boundaries." },
];

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function RmeaPage() {
  const { data: letters } = useSuspenseQuery(lettersQuery);

  return (
    <SiteShell>
      <section className="border-b border-border bg-secondary/50">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-14 md:grid-cols-[1.15fr_1fr] md:gap-16 md:py-20 editorial-enter">
          <div>
            <p className="label-caps inline-flex items-center gap-2 text-xs text-primary"><span className="h-2 w-2 rounded-full bg-gold" /> A Newsletter Series</p>
            <h1 className="script-title mt-5 text-5xl md:text-7xl">Realities With MAE<span className="text-gold">.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
              {description} Written plainly, sent regularly, meant to be read slowly.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><a href="#letters">Read the letters <ArrowDown /></a></Button>
              <Button asChild size="lg" variant="outline"><Link to="/">Read the Journal</Link></Button>
            </div>
          </div>
          <div className="rmea-portrait mx-auto w-full max-w-sm">
            <img src={rmeaMark.url} alt="Mary-Anne Egwunyenga" width={500} height={500} fetchPriority="high" className="aspect-square w-full rounded-full bg-card object-contain" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-14" aria-label="What the letters cover">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {themes.map(({ icon: Icon, title, text }) => (
            <div key={title} className="story-item rounded-lg border border-border bg-card p-6" style={{ boxShadow: "var(--shadow-editorial)" }}>
              <Icon className="h-6 w-6 text-gold" strokeWidth={1.5} aria-hidden="true" />
              <h2 className="font-serif mt-4 text-2xl leading-tight">{title}</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="letters" className="mx-auto max-w-6xl scroll-mt-24 px-6 pt-4" aria-label="Letters archive">
        <p className="label-caps text-xs text-primary">Latest Letters</p>
        <h2 className="font-serif mt-2 text-4xl">From the Archive</h2>
        {letters.length ? (
          <div className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {letters.map((post) => (
              <article key={post.id} className="story-item min-w-0">
                <ArticleLink area="rmea" slug={post.slug} aria-label={`Read ${post.title}`}>
                  <PostCover url={post.cover_image_url} title={post.title} />
                </ArticleLink>
                <div className="pt-5">
                  <p className="text-xs text-muted-foreground">{formatDate(post.published_at)} · {post.read_minutes} min read</p>
                  <h3 className="font-serif mt-3 text-3xl leading-tight"><ArticleLink area="rmea" slug={post.slug}>{post.title}</ArticleLink></h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">{post.excerpt}</p>
                  <ArticleLink area="rmea" slug={post.slug} className="mt-4 inline-flex items-center gap-1 text-sm text-primary">Read the letter <ArrowRight className="h-4 w-4" /></ArticleLink>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-lg border border-dashed border-border bg-card px-6 py-16 text-center">
            <Feather className="mx-auto h-8 w-8 text-gold" strokeWidth={1.5} aria-hidden="true" />
            <h3 className="font-serif mt-4 text-3xl">The first letter is on its way</h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted-foreground">New letters will appear here as soon as they are published.</p>
          </div>
        )}
      </section>
    </SiteShell>
  );
}
