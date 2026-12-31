import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight, Facebook, Instagram, Linkedin, Youtube } from "lucide-react";
import logoMark from "@/assets/daffodils-logo-mark.png.asset.json";
import { Button } from "@/components/ui/button";
import { AdvertisementBanner } from "@/components/advertisement-banner";
import { NewsletterPopup } from "@/components/newsletter-popup";
import { siteSettingsQuery } from "@/lib/site-settings";

const NAV_ITEMS = [
  { to: "/", label: "Journal", isActive: (path: string) => path === "/" || path.startsWith("/blog") },
  { to: "/rmea", label: "RMEA", isActive: (path: string) => path === "/rmea" || path.startsWith("/rmea/") },
] as const;

function MainNav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <nav className="flex items-center gap-1 text-xs sm:gap-4" aria-label="Main navigation">
      {NAV_ITEMS.map((item) => {
        const active = item.isActive(pathname);
        return (
          <Button
            key={item.to}
            variant="ghost"
            size="sm"
            asChild
            aria-current={active ? "page" : undefined}
            className={active ? "bg-gold text-primary hover:bg-gold hover:text-primary" : undefined}
          >
            <Link to={item.to}>{item.label}</Link>
          </Button>
        );
      })}
    </nav>
  );
}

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
        <MainNav />
      </div>
    </header>
  );
}

function SocialLinks() {
  const { data: settings } = useQuery(siteSettingsQuery);
  const links: { label: string; url: string | null | undefined; Icon: LucideIcon | null }[] = [
    { label: "Facebook", url: settings?.facebook_url, Icon: Facebook },
    { label: "Instagram", url: settings?.instagram_url, Icon: Instagram },
    { label: "YouTube", url: settings?.youtube_url, Icon: Youtube },
    { label: "X", url: settings?.x_url, Icon: null },
    { label: "LinkedIn", url: settings?.linkedin_url, Icon: Linkedin },
  ];
  const visibleLinks = links.filter((link) => Boolean(link.url));
  if (!visibleLinks.length) return null;

  return (
    <nav aria-label="Social media accounts" className="mt-6 flex flex-wrap gap-2">
      {visibleLinks.map(({ label, url, Icon }) => {
        if (!url) return null;
        return (
          <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-primary-foreground/30 text-primary-foreground transition-colors hover:border-gold-soft hover:text-gold-soft focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-soft">
            {Icon ? <Icon className="h-4 w-4" aria-hidden="true" /> : <span aria-hidden="true" className="text-sm font-semibold">X</span>}
          </a>
        );
      })}
    </nav>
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
          <p className="mt-4 max-w-md text-sm leading-7 text-primary-foreground/80">Reflections on leadership, faith, wholeness, and purposeful living from Daffodils Nexus Hub.</p>
          <SocialLinks />
        </div>
        <div className="md:justify-self-end">
          <p className="label-caps text-xs text-gold-soft">The Wholesome Blog</p>
          <p className="font-serif mt-3 text-3xl">A little reflection.<br />A more purposeful life.</p>
          <Link to="/" className="mt-5 inline-flex items-center gap-2 text-sm">Explore the journal <ArrowUpRight className="h-4 w-4" /></Link>
          <p className="mt-8 text-xs text-primary-foreground/70">© 2026 Daffodils Nexus Hub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="brand-shell flex min-h-screen flex-col">
      <SiteHeader />
      <AdvertisementBanner />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <NewsletterPopup />
    </div>
  );
}
