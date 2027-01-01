import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { advertisementSchema, advertisementsQuery } from "@/lib/advertisement";
import { siteSettingsQuery } from "@/lib/site-settings";

const inputClass = "mt-1 w-full rounded-md border border-input bg-card px-3 py-2 text-sm";
type Draft = { title: string; message: string; target_url: string; image_url: string; active: boolean };
const emptyDraft: Draft = { title: "", message: "", target_url: "", image_url: "", active: false };

export function AdminAdvertisement() {
  const queryClient = useQueryClient();
  const query = useQuery(advertisementsQuery(true));
  const settingsQuery = useQuery(siteSettingsQuery);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(true);
  const [uploading, setUploading] = useState(false);
  const ads = query.data ?? [];

  function change(values: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...values }));
  }

  function resetForm() {
    setDraft(emptyDraft);
    setEditingId(null);
    setFormOpen(false);
  }

  function startEdit(ad: (typeof ads)[number]) {
    setEditingId(ad.id);
    setDraft({ title: ad.title, message: ad.message, target_url: ad.target_url, image_url: ad.image_url ?? "", active: ad.active });
    setFormOpen(true);
  }

  const save = useMutation({
    mutationFn: async () => {
      const fields = advertisementSchema.parse(draft);
      const result = editingId
        ? await supabase.from("header_advertisement").update(fields).eq("id", editingId)
        : await supabase.from("header_advertisement").insert({ id: crypto.randomUUID(), ...fields });
      if (result.error) throw result.error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["advertisements"] });
      resetForm();
      toast.success(draft.active ? "Advertisement saved and enabled" : "Advertisement saved and hidden");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Could not save advertisement"),
  });

  const toggleSection = useMutation({
    mutationFn: async (visible: boolean) => {
      const { error } = await supabase.from("site_settings").update({ advertisement_visible: visible }).eq("id", "main");
      if (error) throw error;
      return visible;
    },
    onSuccess: async (visible) => {
      await queryClient.invalidateQueries({ queryKey: ["site-settings"] });
      toast.success(visible ? "Advertising section is visible" : "Advertising section is hidden");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Could not update advertising visibility"),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("header_advertisement").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["advertisements"] });
      toast.success("Advertisement deleted");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Could not delete advertisement"),
  });

  async function upload(file: File) {
    setUploading(true);
    try {
      if (!file.type.startsWith("image/")) throw new Error("Choose an image file");
      const path = `ads/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, "_")}`;
      const { error } = await supabase.storage.from("blog-media").upload(path, file);
      if (error) throw error;
      const { data, error: signError } = await supabase.storage.from("blog-media").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (signError || !data) throw signError ?? new Error("Could not link image");
      change({ image_url: data.signedUrl });
      toast.success("Ad image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <section aria-labelledby="advertising-heading" className="brand-panel mt-12 rounded-lg p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="advertising-heading" className="font-serif text-3xl">Advertising space</h2>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">Create one or more ads. Active ads rotate in the strip on Journal, RMAE, and article pages.</p>
        </div>
        <span className="label-caps rounded-full border border-border px-3 py-1 text-[0.6rem] text-muted-foreground">
          {settingsQuery.data?.advertisement_visible ? "Section visible" : "Section hidden"}
        </span>
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-md border border-border bg-card/70 p-4 text-sm">
        <input
          type="checkbox"
          className="mt-1"
          checked={settingsQuery.data?.advertisement_visible ?? false}
          disabled={settingsQuery.isPending || toggleSection.isPending}
          onChange={(event) => toggleSection.mutate(event.target.checked)}
        />
        <span>
          <span className="block font-semibold">Show advertising section to readers</span>
          <span className="mt-1 block text-xs text-muted-foreground">Turn this off to hide every advertisement without deleting them.</span>
        </span>
      </label>
      {settingsQuery.isError ? <p role="alert" className="mt-2 text-sm text-destructive">Could not load the advertising visibility setting.</p> : null}

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-2xl">Saved advertisements</h3>
        <button type="button" onClick={() => { setDraft(emptyDraft); setEditingId(null); setFormOpen(true); }} className="label-caps inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-[0.65rem]">
          <Plus className="h-4 w-4" /> New advertisement
        </button>
      </div>
      {query.isPending ? <p className="mt-4 text-sm">Loading advertisements…</p> : query.isError ? (
        <p role="alert" className="mt-4 text-sm">Could not load advertisements. <button onClick={() => void query.refetch()} className="underline">Try again</button></p>
      ) : ads.length ? (
        <ul className="mt-4 divide-y divide-border rounded-md border border-border bg-card/60">
          {ads.map((ad) => (
            <li key={ad.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="break-words font-medium">{ad.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{ad.active ? "Enabled for the slider" : "Hidden from the slider"}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={() => startEdit(ad)} className="rounded-md border border-border p-2 text-primary" aria-label={`Edit ${ad.title}`}><Pencil className="h-4 w-4" /></button>
                <button type="button" onClick={() => remove.mutate(ad.id)} disabled={remove.isPending} className="rounded-md border border-border p-2 text-destructive disabled:opacity-50" aria-label={`Delete ${ad.title}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="mt-4 text-sm text-muted-foreground">No advertisements yet. Add your first one below.</p>}

      {formOpen ? (
        <form className="mt-6 space-y-4 border-t border-border pt-6" onSubmit={(event) => { event.preventDefault(); save.mutate(); }}>
          <h3 className="font-serif text-2xl">{editingId ? "Edit advertisement" : "New advertisement"}</h3>
          <label className="block text-sm">Ad headline<input required maxLength={120} value={draft.title} onChange={(event) => change({ title: event.target.value })} className={inputClass} /></label>
          <label className="block text-sm">Ad message<textarea maxLength={300} rows={2} value={draft.message} onChange={(event) => change({ message: event.target.value })} className={inputClass} /></label>
          <label className="block text-sm">Advertisement link<input type="url" required placeholder="https://" value={draft.target_url} onChange={(event) => change({ target_url: event.target.value })} className={inputClass} /></label>
          <label className="block text-sm">Ad image link (optional)<input type="url" value={draft.image_url} onChange={(event) => change({ image_url: event.target.value })} className={inputClass} /></label>
          <label className="block text-sm">Upload ad image<input type="file" accept="image/*" disabled={uploading} onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); }} className="mt-2 block w-full text-sm" /></label>
          {draft.image_url ? <div><img src={draft.image_url} alt="Advertisement preview" width={320} height={160} className="h-40 w-full rounded-md bg-cream object-contain" /><button type="button" onClick={() => change({ image_url: "" })} className="mt-2 text-xs underline">Remove ad image</button></div> : null}
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.active} onChange={(event) => change({ active: event.target.checked })} />Show this advertisement in the slider</label>
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={save.isPending || uploading} className="rounded-md bg-primary px-5 py-3 text-sm text-primary-foreground disabled:opacity-60">{save.isPending ? "Saving advertisement…" : editingId ? "Save advertisement changes" : "Save advertisement"}</button>
            <button type="button" onClick={resetForm} className="rounded-md border border-border px-5 py-3 text-sm">Cancel</button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
