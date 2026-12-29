import { useMutation } from "@tanstack/react-query";
import { useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Heart, Mail, Sparkles } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { newsletterEmailSchema } from "@/lib/newsletter";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const DISMISSED_KEY = "daffodils-newsletter-dismissed-at";
const SUBSCRIBED_KEY = "daffodils-newsletter-subscribed";
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

export function NewsletterPopup() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [complete, setComplete] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (pathname.startsWith("/admin") || pathname.startsWith("/auth")) return;
    if (window.localStorage.getItem(SUBSCRIBED_KEY)) return;
    const dismissedAt = Number(window.localStorage.getItem(DISMISSED_KEY) ?? 0);
    if (dismissedAt && Date.now() - dismissedAt < SEVEN_DAYS) return;
    const timer = window.setTimeout(() => setOpen(true), 1200);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  const subscribe = useMutation({
    mutationFn: async () => {
      const normalizedEmail = newsletterEmailSchema.parse(email);
      const { error } = await supabase.from("newsletter_subscribers").insert({ email: normalizedEmail });
      if (error && error.code !== "23505") throw error;
    },
    onMutate: () => setErrorMessage(""),
    onSuccess: () => {
      window.localStorage.setItem(SUBSCRIBED_KEY, "true");
      setComplete(true);
    },
    onError: (error) => {
      const message = error instanceof z.ZodError
        ? error.issues[0]?.message
        : error instanceof Error
          ? error.message
          : "Could not subscribe right now. Please try again.";
      setErrorMessage(message ?? "Could not subscribe right now. Please try again.");
    },
  });

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen && !complete) window.localStorage.setItem(DISMISSED_KEY, String(Date.now()));
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="newsletter-popup max-w-md overflow-hidden border-gold p-0">
        {complete ? (
          <div className="p-8 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="h-8 w-8" /></div>
            <DialogHeader className="mt-5 text-center sm:text-center">
              <DialogTitle className="font-serif text-3xl">Welcome to the Daffodils community!</DialogTitle>
              <DialogDescription className="mt-2 text-base">You’re on the list. Look out for thoughtful notes, new stories, and a little joy in your inbox.</DialogDescription>
            </DialogHeader>
            <Button className="mt-6" onClick={() => setOpen(false)}>Done</Button>
          </div>
        ) : (
          <div className="p-7 sm:p-8">
            <div className="flex items-center justify-between pr-6 text-gold">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gold-soft/45 text-primary"><Mail className="h-7 w-7" /></div>
              <Sparkles className="h-8 w-8" aria-hidden="true" />
            </div>
            <DialogHeader className="mt-5">
              <DialogTitle className="font-serif text-3xl leading-tight">A little joy for your inbox <Heart className="inline h-6 w-6 text-gold" aria-hidden="true" /></DialogTitle>
              <DialogDescription className="mt-2 text-base leading-7">Subscribe to the Daffodils newsletter for new reflections, encouraging stories, and thoughtful notes from our community.</DialogDescription>
            </DialogHeader>
            <form className="mt-6" onSubmit={(event) => { event.preventDefault(); subscribe.mutate(); }}>
              <label className="label-caps text-xs text-primary" htmlFor="newsletter-email">Email address</label>
              <input id="newsletter-email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="mt-2 w-full rounded-md border border-input bg-card px-4 py-3 text-base outline-none focus:ring-2 focus:ring-ring" />
              {errorMessage ? <p role="alert" className="mt-2 text-sm text-destructive">{errorMessage}</p> : null}
              <Button type="submit" size="lg" disabled={subscribe.isPending} className="mt-4 w-full">{subscribe.isPending ? "Subscribing…" : "Subscribe to newsletter"}</Button>
            </form>
            <button type="button" onClick={() => handleOpenChange(false)} className="mt-4 w-full text-center text-sm text-muted-foreground underline underline-offset-4">Maybe later</button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
