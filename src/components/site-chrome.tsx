import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import logoMark from "@/assets/daffodils-logo-mark.png.asset.json";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Sparkles } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="brand-header sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4 md:px-6">
        <Link to="/" className="flex items-center gap-2 leading-none" aria-label="Daffodils Nexus Hub blog">
          <img src={logoMark.url} alt="" className="h-12 w-14 object-contain" />
          <span>
            <span className="brand-script block text-3xl text-foreground">Daffodils</span>
            <span className="label-caps block text-[0.6rem] text-muted-foreground">Nexus Hub</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-4 text-xs" aria-label="Main navigation">
          <Button variant="ghost" size="sm" asChild><Link to="/">Journal</Link></Button>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="brand-footer mt-20 border-t-4 border-gold bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-14 md:grid-cols-2">
        <div>
        <div className="flex items-center gap-3">
            <img src={logoMark.url} alt="Daffodils Nexus Hub" className="h-16 w-20 rounded-md bg-cream object-contain" />
          <p className="script-title text-2xl">Grow. Inspire. Empower.</p>
        </div>
        <p className="mt-4 max-w-md text-sm leading-7 text-primary-foreground/80">
          Reflections on leadership, faith, wholeness, and purposeful living from Daffodils Nexus
          Hub.
        </p>
        </div>
        <div className="md:justify-self-end">
          <p className="label-caps text-xs text-gold-soft">The Wholesome Blog</p>
          <p className="font-serif mt-3 text-3xl">A little reflection.<br />A more purposeful life.</p>
          <Link to="/" className="mt-5 inline-flex items-center gap-2 text-sm">Explore the journal <ArrowUpRight className="h-4 w-4" /></Link>
        <p className="mt-8 text-xs text-primary-foreground/70">
          © 2026 Daffodils Nexus Hub. All rights reserved.
        </p>
        </div>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="brand-shell flex min-h-screen flex-col">
      <SiteHeader />
      <div className="holiday-ribbon px-5 py-3 text-center">
        <p className="inline-flex items-center justify-center gap-3 text-xs font-medium tracking-wide sm:text-sm">
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>A season of joy. A new chapter of possibility.</span>
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
        </p>
      </div>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
