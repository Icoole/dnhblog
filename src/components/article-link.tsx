import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { PublicationArea } from "@/lib/posts.functions";

type Props = { area: PublicationArea; slug: string; className?: string; "aria-label"?: string; children: ReactNode };

export function ArticleLink({ area, slug, children, ...rest }: Props) {
  return area === "rmea" ? (
    <Link to="/rmae/$slug" params={{ slug }} {...rest}>{children}</Link>
  ) : (
    <Link to="/blog/$slug" params={{ slug }} {...rest}>{children}</Link>
  );
}
