import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import { advertisementQuery } from "@/lib/advertisement";

export function AdvertisementBanner() {
  const { data: ad } = useQuery(advertisementQuery());
  if (!ad?.active) return null;
  return (
    <aside aria-label="Advertisement" className="holiday-ribbon px-5 py-3">
      <a href={ad.target_url} target="_blank" rel="sponsored noopener noreferrer" className="mx-auto flex max-w-6xl items-center gap-4 rounded-md outline-offset-4 focus-visible:outline-2">
        {ad.image_url ? <img src={ad.image_url} alt={ad.title} width={160} height={80} decoding="async" className="h-20 w-24 shrink-0 rounded-md bg-cream object-contain sm:w-40" /> : null}
        <div className="min-w-0 flex-1">
          <span className="label-caps text-[0.6rem] text-gold-soft">Advertisement</span>
          <p className="break-words font-semibold sm:text-lg">{ad.title}</p>
          {ad.message ? <p className="mt-1 break-words text-xs text-primary-foreground/85 sm:text-sm">{ad.message}</p> : null}
        </div>
        <span className="flex shrink-0 items-center gap-1 text-xs"><span className="hidden sm:inline">Learn more</span><ArrowUpRight className="size-4" aria-hidden="true" /></span>
      </a>
    </aside>
  );
}