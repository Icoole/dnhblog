import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { emptySocialLinks, siteSettingsQuery, socialLinkFields, socialLinksSchema, type SocialLinkDraft, type SocialLinkKey } from "@/lib/site-settings";

const inputClass = "mt-1 w-full rounded-md border border-input bg-card px-3 py-2 text-sm";

export function AdminSocialLinks() {
  const queryClient = useQueryClient();
  const query = useQuery(siteSettingsQuery);
  const [draft, setDraft] = useState<SocialLinkDraft | null>(null);
  const values: SocialLinkDraft = draft ?? {
    youtube_url: query.data?.youtube_url ?? "",
    instagram_url: query.data?.instagram_url ?? "",
    facebook_url: query.data?.facebook_url ?? "",
    x_url: query.data?.x_url ?? "",
    linkedin_url: query.data?.linkedin_url ?? "",
  };

  function change(key: SocialLinkKey, value: string) {
    setDraft({ ...values, [key]: value });
  }

  const save = useMutation({
    mutationFn: async () => {
      const fields = socialLinksSchema.parse(values);
      const { error } = await supabase.from("site_settings").update(fields).eq("id", "main");
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["site-settings"] });
      setDraft(null);
      toast.success("Social media accounts saved");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Could not save social media accounts"),
  });

  return (
    <section aria-labelledby="social-heading" className="brand-panel mt-8 rounded-lg p-5 sm:p-6">
      <h2 id="social-heading" className="font-serif text-3xl">Social media accounts</h2>
      <p className="mt-2 text-sm text-muted-foreground">Add the profiles readers can open from the footer. YouTube is included; empty fields stay hidden.</p>
      {query.isPending ? <p className="mt-4 text-sm">Loading social accounts…</p> : query.isError ? <p role="alert" className="mt-4 text-sm">Could not load social accounts. <button onClick={() => void query.refetch()} className="underline">Try again</button></p> : (
        <form className="mt-5" onSubmit={(event) => { event.preventDefault(); save.mutate(); }}>
          <div className="grid gap-4 sm:grid-cols-2">
            {socialLinkFields.map((field) => (
              <label key={field.key} className="block text-sm">{field.label}<input type="url" value={values[field.key]} placeholder={field.placeholder} onChange={(event) => change(field.key, event.target.value)} className={inputClass} /></label>
            ))}
          </div>
          <button type="submit" disabled={save.isPending} className="mt-5 rounded-md bg-primary px-5 py-3 text-sm text-primary-foreground disabled:opacity-60">{save.isPending ? "Saving social accounts…" : "Save social accounts"}</button>
        </form>
      )}
    </section>
  );
}
