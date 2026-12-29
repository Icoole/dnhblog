import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { advertisementsQuery } from "@/lib/advertisement";
import { siteSettingsQuery } from "@/lib/site-settings";

export function AdvertisementBanner() {
  const { data: settings } = useQuery(siteSettingsQuery);
  const { data } = useQuery(advertisementsQuery());
  const ads = data ?? [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (activeIndex >= ads.length) setActiveIndex(0);
  }, [activeIndex, ads.length]);

  useEffect(() => {
    if (!playing || ads.length < 2) return;
    const timer = window.setInterval(() => setActiveIndex((current) => (current + 1) % ads.length), 7000);
    return () => window.clearInterval(timer);
  }, [playing, ads.length]);

  if (!settings?.advertisement_visible || ads.length === 0) return null;
  const ad = ads[activeIndex] ?? ads[0];
  if (!ad) return null;

  function selectAdvertisement(index: number) {
    setActiveIndex(index);
    setPlaying(false);
  }

  return (
    <aside aria-label="Advertisements" className="holiday-ribbon px-5 py-3">
      <div key={ad.id} className="ad-slide mx-auto max-w-6xl">
        <a href={ad.target_url} target="_blank" rel="sponsored noopener noreferrer" className="flex items-center gap-4 rounded-md outline-offset-4 focus-visible:outline-2">
          {ad.image_url ? <img src={ad.image_url} alt={ad.title} width={160} height={80} decoding="async" className="h-20 w-24 shrink-0 rounded-md bg-cream object-contain sm:w-40" /> : null}
          <div className="min-w-0 flex-1">
            <span className="label-caps text-[0.6rem] text-gold-soft">Advertisement</span>
            <p className="break-words font-semibold sm:text-lg">{ad.title}</p>
            {ad.message ? <p className="mt-1 break-words text-xs text-primary-foreground/85 sm:text-sm">{ad.message}</p> : null}
          </div>
          <span className="flex shrink-0 items-center gap-1 text-xs"><span className="hidden sm:inline">Learn more</span><ArrowUpRight className="size-4" aria-hidden="true" /></span>
        </a>
        {ads.length > 1 ? (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2" aria-label="Advertisement controls">
            <button type="button" onClick={() => selectAdvertisement((activeIndex - 1 + ads.length) % ads.length)} className="rounded-full border border-primary-foreground/35 p-1.5 text-primary-foreground transition-colors hover:bg-primary-foreground/10" aria-label="Previous advertisement"><ChevronLeft className="h-4 w-4" /></button>
            <span className="min-w-12 text-center text-xs text-primary-foreground/85" aria-live="polite">{activeIndex + 1} / {ads.length}</span>
            <button type="button" onClick={() => selectAdvertisement((activeIndex + 1) % ads.length)} className="rounded-full border border-primary-foreground/35 p-1.5 text-primary-foreground transition-colors hover:bg-primary-foreground/10" aria-label="Next advertisement"><ChevronRight className="h-4 w-4" /></button>
            <button type="button" onClick={() => setPlaying((current) => !current)} className="ml-2 inline-flex items-center gap-1 rounded-full border border-primary-foreground/35 px-3 py-1.5 text-xs text-primary-foreground transition-colors hover:bg-primary-foreground/10">
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}{playing ? "Pause" : "Play"}
            </button>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
