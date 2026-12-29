import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { advertisementQuery, advertisementSchema } from "@/lib/advertisement";

const inputClass = "mt-1 w-full rounded-md border border-input bg-card px-3 py-2 text-sm";
type Draft = { title: string; message: string; target_url: string; image_url: string; active: boolean };

export function AdminAdvertisement() {
  const queryClient = useQueryClient();
  const query = useQuery(advertisementQuery(true));
  const [draft, setDraft] = useState<Draft | null>(null);
  const [uploading, setUploading] = useState(false);
  const ad = draft ?? { title: query.data?.title ?? "", message: query.data?.message ?? "", target_url: query.data?.target_url ?? "", image_url: query.data?.image_url ?? "", active: query.data?.active ?? false };
  function change(values: Partial<Draft>) { setDraft({ ...ad, ...values }); }
  const save = useMutation({
    mutationFn: async () => {
      const fields = advertisementSchema.parse(ad);
      const { error } = await supabase.from("header_advertisement").upsert({ id: "main", ...fields }).select("id").single();
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["advertisement"] });
      setDraft(null);
      toast.success(ad.active ? "Advertisement published" : "Advertisement saved and hidden");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Could not save advertisement"),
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
    } catch (error) { toast.error(error instanceof Error ? error.message : "Upload failed"); }
    finally { setUploading(false); }
  }
  return (
    <section aria-labelledby="advertising-heading" className="brand-panel mt-12 rounded-lg p-5 sm:p-6">
      <h2 id="advertising-heading" className="font-serif text-3xl">Advertising space</h2>
      <p className="mt-2 text-sm text-muted-foreground">Replace the former seasonal strip with an ad on Journal, RMEA, and article pages. Leave it hidden until ready.</p>
      {query.isPending ? <p className="mt-4">Loading advertisement…</p> : query.isError ? <p role="alert" className="mt-4">Could not load the advertisement. <button onClick={() => void query.refetch()} className="underline">Try again</button></p> : (
        <form className="mt-5 space-y-4" onSubmit={(event) => { event.preventDefault(); save.mutate(); }}>
          <label className="block text-sm">Ad headline<input required maxLength={120} value={ad.title} onChange={(e) => change({ title: e.target.value })} className={inputClass} /></label>
          <label className="block text-sm">Ad message<textarea maxLength={300} rows={2} value={ad.message} onChange={(e) => change({ message: e.target.value })} className={inputClass} /></label>
          <label className="block text-sm">Advertisement link<input type="url" required placeholder="https://" value={ad.target_url} onChange={(e) => change({ target_url: e.target.value })} className={inputClass} /></label>
          <label className="block text-sm">Ad image link (optional)<input type="url" value={ad.image_url} onChange={(e) => change({ image_url: e.target.value })} className={inputClass} /></label>
          <label className="block text-sm">Upload ad image<input type="file" accept="image/*" disabled={uploading} onChange={(e) => { const file = e.target.files?.[0]; if (file) void upload(file); }} className="mt-2 block w-full text-sm" /></label>
          {ad.image_url ? <div><img src={ad.image_url} alt="Advertisement preview" width={320} height={160} className="h-40 w-full rounded-md bg-cream object-contain" /><button type="button" onClick={() => change({ image_url: "" })} className="mt-2 text-xs underline">Remove ad image</button></div> : null}
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={ad.active} onChange={(e) => change({ active: e.target.checked })} />Show advertisement on the site</label>
          <button type="submit" disabled={save.isPending || uploading} className="rounded-md bg-primary px-5 py-3 text-sm text-primary-foreground disabled:opacity-60">{save.isPending ? "Saving advertisement…" : "Save advertisement"}</button>
        </form>
      )}
    </section>
  );
}