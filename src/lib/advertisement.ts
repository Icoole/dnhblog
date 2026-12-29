import { z } from "zod";
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const webLink = z.string().trim().url("Enter a complete website link").refine(
  (value) => /^https?:\/\//i.test(value), "Use an http or https website link",
);

export const advertisementSchema = z.object({
  title: z.string().trim().min(1, "Add an ad headline").max(120),
  message: z.string().trim().max(300),
  target_url: webLink,
  image_url: z.union([z.literal(""), webLink.refine((value) => value.startsWith("https://"), "Use an https image link")]).transform((value) => value || null),
  active: z.boolean(),
});

export const advertisementsQuery = (admin = false) => queryOptions({
  queryKey: ["advertisements", admin ? "admin" : "public"],
  queryFn: async () => {
    let query = supabase.from("header_advertisement").select("*");
    if (!admin) query = query.eq("active", true);
    const { data, error } = await query.order("created_at", { ascending: true }).order("id", { ascending: true });
    if (error) throw error;
    return data;
  },
});
