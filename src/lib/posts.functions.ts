import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export type BlogPost = Database["public"]["Tables"]["posts"]["Row"];
export type PublicationArea = "journal" | "rmea";

const areaOf = (value: unknown): PublicationArea => (value === "rmea" ? "rmea" : "journal");

export const listPosts = createServerFn({ method: "GET" })
  .inputValidator((data: { area: PublicationArea }) => ({ area: areaOf(data?.area) }))
  .handler(async ({ data }) => {
    const { data: rows, error } = await publicClient()
      .from("posts")
      .select("*")
      .eq("published", true)
      .eq("publication_area", data.area)
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false });
    if (error) return [] as BlogPost[];
    return (rows ?? []) as BlogPost[];
  });

export const getPost = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string; area: PublicationArea }) => ({
    slug: String(data?.slug ?? ""),
    area: areaOf(data?.area),
  }))
  .handler(async ({ data }) => {
    const { data: post } = await publicClient()
      .from("posts")
      .select("*")
      .eq("slug", data.slug)
      .eq("published", true)
      .eq("publication_area", data.area)
      .lte("published_at", new Date().toISOString())
      .maybeSingle();
    return (post ?? null) as BlogPost | null;
  });
