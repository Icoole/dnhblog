import { Link } from "@tanstack/react-router";
import { ArrowLeft, Calendar, Clock, LinkIcon } from "lucide-react";

import type { BlogPost, PublicationArea } from "@/lib/posts.functions";
import { ArticleLink } from "@/components/article-link";
import { PostCover } from "@/components/post-cover";
import { PostInteractions } from "@/components/post-interactions";
import { SharePost } from "@/components/share-post";

type PostLink = { label?: string; url?: string };

function embedUrl(url: string) {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

export function ArticleView({ post: data, related, area }: { post: BlogPost; related: BlogPost[]; area: PublicationArea }) {
  const links = (Array.isArray(data.links) ? data.links : []) as PostLink[];
  const embed = data.video_url ? embedUrl(data.video_url) : null;
  const more = related.filter((post) => post.id !== data.id).slice(0, 2);
  const backClass = "label-caps inline-flex items-center gap-2 text-xs text-primary";

  return (
    <article className="mx-auto max-w-3xl px-6 py-12 editorial-enter">
      {area === "rmea" ? (
        <Link to="/rmae" className={backClass}><ArrowLeft className="h-3 w-3" /> All letters</Link>
      ) : (
        <Link to="/" className={backClass}><ArrowLeft className="h-3 w-3" /> All articles</Link>
      )}
      <p className="label-caps mt-8 text-xs text-primary">{area === "rmea" ? `Realities with MAE · ${data.category}` : data.category}</p>
      <h1 className="script-title mt-2 text-5xl md:text-6xl">{data.title}</h1>
      <p className="mt-5 font-serif text-2xl leading-relaxed text-muted-foreground">{data.excerpt}</p>
      <div className="label-caps mt-4 flex flex-wrap items-center gap-4 text-[0.65rem] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          {new Date(data.published_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3 w-3" /> {data.read_minutes} min read
        </span>
      </div>

      {data.cover_image_url ? (
        <div className="mt-10">
          <PostCover url={data.cover_image_url} title={data.title} large />
        </div>
      ) : null}

      <div className="prose-wholesome mt-10 text-lg leading-relaxed">
        {data.content.split(/\n{2,}/).map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>

      {data.video_url ? (
        <div className="mt-10">
          {embed ? (
            <iframe
              src={embed}
              title={`${data.title} video`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
              allowFullScreen
              className="aspect-video w-full rounded-lg border border-border"
            />
          ) : (
            <video src={data.video_url} controls className="w-full rounded-lg" />
          )}
        </div>
      ) : null}

      {links.length > 0 ? (
        <div className="mt-12 rounded-lg border border-border bg-cream p-6">
          <p className="label-caps text-xs text-primary">Links &amp; resources</p>
          <ul className="mt-4 space-y-2">
            {links.map((l, i) => (
              <li key={i}>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-foreground underline underline-offset-4 hover:text-primary"
                >
                  <LinkIcon className="h-3 w-3" /> {l.label || l.url}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <SharePost title={data.title} slug={data.slug} basePath={area === "rmea" ? "/rmae" : "/blog"} />
      <PostInteractions postId={data.id} />
      {more.length ? (
        <section className="mt-16 border-t border-border pt-8" aria-label={area === "rmea" ? "More letters" : "More articles"}>
          <p className="label-caps text-xs text-primary">Keep reading</p>
          <h2 className="font-serif mt-2 text-4xl">{area === "rmea" ? "More letters" : "More to reflect on"}</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {more.map((post) => (
              <ArticleLink key={post.id} area={area} slug={post.slug} className="story-item">
                <PostCover url={post.cover_image_url} title={post.title} />
                <p className="mt-4 text-xs text-primary">{post.category}</p>
                <h3 className="font-serif mt-2 text-3xl">{post.title}</h3>
              </ArticleLink>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
