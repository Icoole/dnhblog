import { z } from "zod";
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const socialUrl = z.union([
  z.literal(""),
  z.string().trim().url("Enter a complete website link").refine(
    (value) => value.startsWith("https://"), "Use an https social media link",
  ),
]).transform((value) => value || null);

export const socialLinksSchema = z.object({
  youtube_url: socialUrl,
  instagram_url: socialUrl,
  facebook_url: socialUrl,
  x_url: socialUrl,
  linkedin_url: socialUrl,
});

export const socialLinkFields = [
  { key: "youtube_url", label: "YouTube", placeholder: "https://youtube.com/@yourchannel" },
  { key: "instagram_url", label: "Instagram", placeholder: "https://instagram.com/yourprofile" },
  { key: "facebook_url", label: "Facebook", placeholder: "https://facebook.com/yourpage" },
  { key: "x_url", label: "X (Twitter)", placeholder: "https://x.com/yourprofile" },
  { key: "linkedin_url", label: "LinkedIn", placeholder: "https://linkedin.com/company/yourcompany" },
] as const;

export type SocialLinkKey = (typeof socialLinkFields)[number]["key"];
export type SocialLinkDraft = Record<SocialLinkKey, string>;

export const emptySocialLinks: SocialLinkDraft = {
  youtube_url: "",
  instagram_url: "",
  facebook_url: "",
  x_url: "",
  linkedin_url: "",
};

export const siteSettingsQuery = queryOptions({
  queryKey: ["site-settings"],
  queryFn: async () => {
    const { data, error } = await supabase.from("site_settings").select("*").eq("id", "main").maybeSingle();
    if (error) throw error;
    return data;
  },
});
