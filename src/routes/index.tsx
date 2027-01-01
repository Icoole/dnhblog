import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Flower2, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PostCover } from "@/components/post-cover";
import { filterArticles } from "@/lib/post-discovery";

import { postsQuery as areaPostsQuery } from "@/lib/post-queries";
import { SiteShell } from "@/components/site-chrome";

const postsQuery = areaPostsQuery("journal");

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(postsQuery),
  head: () => ({
    meta: [
      { title: "The Wholesome Blog — Daffodils Nexus Hub" },
      {
        name: "description",
        content:
          "Reflections on leadership, faith, wholeness, and purposeful living from Daffodils Nexus Hub.",
      },
      { property: "og:title", content: "The Wholesome Blog — Daffodils Nexus Hub" },
      {
        property: "og:description",
        content: "Writings on leadership, faith, wholeness, and building a purposeful life.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: () => (
    <SiteShell>
      <p className="py-24 text-center text-muted-foreground">The blog could not be loaded.</p>
    </SiteShell>
  ),
  component: BlogIndex,
});

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function BlogIndex() {
  const { data: posts } = useSuspenseQuery(postsQuery);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(posts.map((post) => post.category))];
  const browsing = Boolean(search.trim()) || category !== "All";
  const articles = filterArticles(posts, search, category);

  return (
    <SiteShell>
      <section className="mx-auto max-w-6xl px-6 pb-10 pt-12 md:pt-16 editorial-enter">
        <p className="label-caps text-xs text-primary">Faith · Leadership · Purposeful living</p>
        <h1 className="script-title mt-4 text-5xl md:text-7xl">The Daffodils Journal<span className="text-gold">.</span></h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">Reflections on faith, wholeness, and the quiet work of building a purposeful life.</p>
      </section>

      <section className="mx-auto max-w-6xl px-6 pt-14" aria-label="Browse articles">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div><p className="label-caps text-xs text-primary">Ideas to grow with</p><h2 className="font-serif mt-2 text-4xl">{browsing ? "Explore the journal" : "More from the journal"}</h2></div>
          <label className="flex h-11 w-full items-center gap-2 rounded-md border border-input bg-card px-3 sm:w-72"><Search className="h-4 w-4 text-muted-foreground" /><input aria-label="Search articles" placeholder="Search articles…" value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>
        </div>
        <div className="my-7 flex flex-wrap gap-2" aria-label="Article categories">
          {categories.map((item) => <Button key={item} size="sm" variant={category === item ? "default" : "ghost"} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</Button>)}
        </div>
        {articles.length ? <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((post) => <article key={post.id} className="brand-card story-item min-w-0">
            <Link to="/blog/$slug" params={{ slug: post.slug }} aria-label={`Read ${post.title}`}><PostCover url={post.cover_image_url} title={post.title} /></Link>
            <div className="pt-5"><p className="label-caps text-xs font-medium text-primary">{post.category}</p>
              <h3 className="font-serif mt-3 text-3xl leading-tight"><Link to="/blog/$slug" params={{ slug: post.slug }}>{post.title}</Link></h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{post.excerpt}</p>
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground"><span>{formatDate(post.published_at)} · {post.read_minutes} min</span><Link to="/blog/$slug" params={{ slug: post.slug }} className="inline-flex items-center gap-1 text-primary">Read <ArrowRight className="h-4 w-4" /></Link></div>
            </div>
          </article>)}
        </div> : <div className="py-16 text-center"><Flower2 className="mx-auto h-8 w-8 text-gold" /><h3 className="font-serif mt-4 text-3xl">{posts.length ? "No stories found" : "The journal is growing"}</h3>{browsing && <Button variant="link" onClick={() => { setSearch(""); setCategory("All"); }}>View all articles</Button>}</div>}
      </section>
    </SiteShell>
  );
}
