import { queryOptions } from "@tanstack/react-query";
import { getPost, listPosts, type PublicationArea } from "@/lib/posts.functions";

export const postsQuery = (area: PublicationArea) =>
  queryOptions({ queryKey: ["posts", area], queryFn: () => listPosts({ data: { area } }) });

export const postQuery = (area: PublicationArea, slug: string) =>
  queryOptions({ queryKey: ["post", area, slug], queryFn: () => getPost({ data: { slug, area } }) });
