import { useEffect, useState } from "react";
import { Flower2 } from "lucide-react";

export function PostCover({ url, title, large = false }: { url: string | null; title: string; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [url]);
  if (!url || failed) return (
    <div className={`editorial-cover cover-frame flex flex-col items-start justify-end gap-5 p-8 ${large ? "cover-frame-large" : ""}`}>
      <Flower2 className="h-10 w-10 text-gold" strokeWidth={1} aria-hidden="true" />
      <span className="font-serif text-3xl leading-tight text-secondary-foreground">{title}</span>
      <span className="label-caps text-xs text-secondary-foreground/70">Daffodils · The Wholesome Blog</span>
    </div>
  );
  return (
    <div className={`cover-frame cover-frame-image ${large ? "cover-frame-large" : ""}`}>
      <img
        src={url}
        alt={title}
        onError={() => setFailed(true)}
        loading={large ? "eager" : "lazy"}
        fetchPriority={large ? "high" : "auto"}
        decoding="async"
      />
    </div>
  );
}