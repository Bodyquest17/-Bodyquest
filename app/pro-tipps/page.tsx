"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

type TipContent = {
  title: string;
  routine: [string, string, string][];
  supplements: string[];
  supplementNote: string;
  quote: string;
};
type TipState = { kind: "loading" | "signin" | "error" } | { kind: "ready"; content: TipContent };

export default function ProTippsPage() {
  const [state, setState] = useState<TipState>({ kind: "loading" });
  useEffect(() => {
    let active = true;
    let pending: AbortController | undefined;
    try {
      const supabase = getSupabase();
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        pending?.abort();
        const token = session?.access_token;
        if (!token) { setState({ kind: "signin" }); return; }
        const controller = new AbortController();
        pending = controller;
        setState({ kind: "loading" });
        void (async () => {
          try {
            const response = await fetch("/api/pro-tipps", {
              headers: { Authorization: `Bearer ${token}` },
              cache: "no-store",
              signal: controller.signal,
            });
            const next: TipState = response.ok
              ? { kind: "ready", content: await response.json() as TipContent }
              : { kind: response.status === 401 ? "signin" : "error" };
            if (active && !controller.signal.aborted) setState(next);
          } catch {
            if (active && !controller.signal.aborted) setState({ kind: "error" });
          }
        })();
      });
      return () => { active = false; pending?.abort(); subscription.unsubscribe(); };
    } catch {
      setState({ kind: "error" });
    }
  }, []);

  if (state.kind !== "ready") {
    return <main className="mx-auto max-w-lg space-y-4 p-6" lang="de">
      {state.kind === "loading" ? <p role="status">Wird geladen …</p> :
        state.kind === "error" ? <p role="alert">Der Mitgliederbereich konnte nicht geladen werden. Bitte lade die Seite erneut.</p> :
        <><p>Dieser Bereich ist nur für angemeldete Mitglieder.</p><Link href="/login?weiter=tipps" className="btn-primary">Anmelden</Link></>}
    </main>;
  }
  const { content } = state;
  return (
    <main className="mx-auto w-full max-w-3xl space-y-4 px-4 pb-10 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8" lang="de">
      <Link href="/health#health-food" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
        <ArrowLeft size={16} aria-hidden="true" /> Zurück zur Ernährung
      </Link>
      <header className="rounded-2xl border border-accent/30 bg-surface p-5 sm:p-8">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-accent"><Sparkles size={16} aria-hidden="true" /> BodyQuest Pro-Tipp</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold text-accent sm:text-5xl">{content.title}</h1>
        <p className="mt-2 text-paper">So organisiere ich meine Mahlzeiten und Supplements im Alltag. Nimm dir raus, was zu dir passt.</p>
      </header>

      <section className="rounded-2xl border border-white/10 bg-surface p-5 sm:p-8" aria-labelledby="meine-routine">
        <h2 id="meine-routine" className="text-xl font-bold text-paper">Meine Routine</h2>
        <ol className="mt-3 divide-y divide-white/10">
          {content.routine.map(([time, title, copy]) => (
            <li key={time} className="grid gap-1 py-3 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4">
              <p className="text-sm font-bold text-accent">{time}</p>
              <div><h3 className="font-semibold text-paper">{title}</h3><p className="mt-1 text-sm leading-relaxed text-muted">{copy}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-2xl border border-white/10 bg-surface p-5 sm:p-8" aria-labelledby="meine-supplements">
        <h2 id="meine-supplements" className="text-xl font-bold text-paper">Meine Supplements</h2>
        <ul className="mt-3 flex flex-wrap gap-2 text-sm text-accent">
          {content.supplements.map((item) => (
            <li key={item} className="rounded-lg border border-accent/30 px-3 py-1">{item}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">{content.supplementNote}</p>
      </section>

      <aside className="rounded-xl border border-white/10 p-4 text-sm leading-relaxed text-muted" aria-labelledby="persoenlicher-einblick">
        <h2 id="persoenlicher-einblick" className="font-semibold text-paper">Persönlicher Einblick, kein Ernährungsplan</h2>
        <p className="mt-1">Du musst kein Frühstück auslassen oder Kohlenhydrate einschränken. Iss genug für deinen Alltag und dein Training. Shakes und Supplements sind optional und ersetzen keine ausgewogene Ernährung. Wenn du minderjährig bist, schwanger bist, Medikamente nimmst oder eine Erkrankung hast, kläre Fasten oder Supplements vorher fachlich ab.</p>
        <a className="mt-2 inline-flex min-h-11 items-center rounded-sm font-semibold text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent" href="https://www.dge.de/gesunde-ernaehrung/gezielte-ernaehrung/ernaehrung-und-sport/">DGE: Ernährung und Sport</a>
      </aside>

      <blockquote className="rounded-2xl border border-accent/30 bg-surface p-5 text-lg font-bold text-accent sm:p-8">
        {content.quote}
      </blockquote>
    </main>
  );
}
