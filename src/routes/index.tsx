import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Clock, ArrowRight, ArrowUpRight, Flower2, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PostCover } from "@/components/post-cover";
import { filterArticles } from "@/lib/post-discovery";

import { listPosts } from "@/lib/posts.functions";
import { SiteShell } from "@/components/site-chrome";

const postsQuery = queryOptions({
  queryKey: ["posts"],
  queryFn: () => listPosts(),
});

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
  const featured = posts.find((post) => post.featured) ?? posts[0];
  const browsing = Boolean(search.trim()) || category !== "All";
  const articles = filterArticles(browsing ? posts : posts.filter((post) => post.id !== featured?.id), search, category);

  return (
    <SiteShell>
      <section className="mx-auto max-w-6xl px-6 pb-10 pt-12 md:pt-16 editorial-enter">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
          <p className="label-caps flex items-center gap-2 text-xs text-primary"><Flower2 className="h-4 w-4 text-gold" /> The Wholesome Blog</p>
          <p className="text-xs text-muted-foreground">Faith · Leadership · Purposeful living</p>
        </div>
        <h1 className="script-title mt-6 text-5xl md:text-7xl">The Daffodils Journal<span className="text-gold">.</span></h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">Reflections on faith, wholeness, and the quiet work of building a purposeful life.</p>
      </section>

      {!browsing && featured ? (
        <section className="border-y border-border bg-secondary/50">
          <article className="mx-auto grid max-w-6xl items-center gap-8 px-6 py-8 md:grid-cols-[1.05fr_1fr] md:gap-14 md:py-12 editorial-enter editorial-late">
            <Link to="/blog/$slug" params={{ slug: featured.slug }} aria-label={`Read ${featured.title}`}>
              <PostCover url={featured.cover_image_url} title={featured.title} large />
            </Link>
            <div>
              <p className="label-caps inline-flex items-center gap-2 text-xs text-primary"><span className="h-2 w-2 rounded-full bg-gold" /> Editor’s pick <span className="text-muted-foreground">/ {featured.category}</span></p>
              <h2 className="font-serif mt-5 text-4xl leading-tight md:text-5xl"><Link to="/blog/$slug" params={{ slug: featured.slug }}>{featured.title}</Link></h2>
              <p className="mt-5 text-base leading-8 text-muted-foreground">{featured.excerpt}</p>
              <div className="mt-6 flex flex-wrap gap-4 text-xs text-muted-foreground"><span>{formatDate(featured.published_at)}</span><span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {featured.read_minutes} min read</span></div>
              <Button asChild className="mt-8" size="lg"><Link to="/blog/$slug" params={{ slug: featured.slug }}>Read the story <ArrowUpRight /></Link></Button>
            </div>
          </article>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-6 pt-14" aria-label="Browse articles">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div><p className="label-caps text-xs text-primary">Ideas to grow with</p><h2 className="font-serif mt-2 text-4xl">{browsing ? "Explore the journal" : "More from the journal"}</h2></div>
          <label className="flex h-11 w-full items-center gap-2 rounded-md border border-input bg-card px-3 sm:w-72"><Search className="h-4 w-4 text-muted-foreground" /><input aria-label="Search articles" placeholder="Search articles…" value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>
        </div>
        <div className="my-7 flex flex-wrap gap-2" aria-label="Article categories">
          {categories.map((item) => <Button key={item} size="sm" variant={category === item ? "default" : "ghost"} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</Button>)}
        </div>
        {articles.length ? <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((post) => <article key={post.id} className="story-item min-w-0">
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
