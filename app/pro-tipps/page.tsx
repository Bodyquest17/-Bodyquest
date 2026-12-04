import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Mimouns Geheimtipps",
  description: "Mimouns persönliche BodyQuest-Routine für Mahlzeiten, Proteinshakes und Supplements. Kostenlos und ohne Anmeldung.",
};

const routine = [
  ["Morgens", "Ein leichter Start", "Ich lasse das feste Frühstück meistens weg. Wenn ich morgens Hunger habe, esse ich etwas Eiweißreiches mit wenig Kohlenhydraten, zum Beispiel Eier oder Natur-Skyr. Oft trinke ich morgens einen IsoClear- oder Whey-Shake. Bei meinem Produkt nehme ich zwei Scoops. Das ist meine Menge, keine allgemeine Portionsangabe."],
  ["14–15 Uhr", "Erste Hauptmahlzeit", "Eiweiß und Kohlenhydrate kommen bei mir zusammen auf den Teller. Ein Beispiel: Hähnchen oder Tofu mit Reis und Gemüse."],
  ["19–20 Uhr", "Zweite Hauptmahlzeit", "Wieder Eiweiß plus Kohlenhydrate, zum Beispiel Fisch oder Linsen mit Kartoffeln und Gemüse."],
  ["Vor dem Schlafen", "Shake nach Wahl", "Wenn es für mich an dem Tag passt, trinke ich noch einen Shake nach Wahl."],
  ["Zwischendurch", "Mein Snack", "Wenn ich snacke, reicht mir meistens maximal eine Handvoll ungesalzener Nüsse."],
] as const;

export default function ProTippsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-4 px-4 pb-10 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8" lang="de">
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
        <ArrowLeft size={16} aria-hidden="true" /> BodyQuest Startseite
      </Link>
      <header className="rounded-2xl border border-accent/30 bg-surface p-5 sm:p-8">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-accent"><Sparkles size={16} aria-hidden="true" /> BodyQuest Pro-Tipp</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold text-accent sm:text-5xl">Mimouns Geheimtipps</h1>
        <p className="mt-2 text-paper">So organisiere ich meine Mahlzeiten und Supplements im Alltag. Nimm dir raus, was zu dir passt.</p>
      </header>

      <section className="rounded-2xl border border-white/10 bg-surface p-5 sm:p-8" aria-labelledby="meine-routine">
        <h2 id="meine-routine" className="text-xl font-bold text-paper">Meine Routine</h2>
        <ol className="mt-3 divide-y divide-white/10">
          {routine.map(([time, title, copy]) => (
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
          {["Kreatin", "Whey oder IsoClear", "Omega‑3", "Multivitamin-Komplex", "Schwarzkümmelöl"].map((item) => (
            <li key={item} className="rounded-lg border border-accent/30 px-3 py-1">{item}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">Schwarzkümmelöl nehme ich persönlich zusätzlich. Das hier ist meine Auswahl, keine Einkaufsliste für dich.</p>
      </section>

      <aside className="rounded-xl border border-white/10 p-4 text-sm leading-relaxed text-muted" aria-labelledby="persoenlicher-einblick">
        <h2 id="persoenlicher-einblick" className="font-semibold text-paper">Persönlicher Einblick, kein Ernährungsplan</h2>
        <p className="mt-1">Du musst kein Frühstück auslassen oder Kohlenhydrate einschränken. Iss genug für deinen Alltag und dein Training. Shakes und Supplements sind optional und ersetzen keine ausgewogene Ernährung. Wenn du minderjährig bist, schwanger bist, Medikamente nimmst oder eine Erkrankung hast, kläre Fasten oder Supplements vorher fachlich ab.</p>
        <a className="mt-2 inline-flex min-h-11 items-center rounded-sm font-semibold text-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent" href="https://www.dge.de/gesunde-ernaehrung/gezielte-ernaehrung/ernaehrung-und-sport/">DGE: Ernährung und Sport</a>
      </aside>

      <blockquote className="rounded-2xl border border-accent/30 bg-surface p-5 text-lg font-bold text-accent sm:p-8">
        „Du musst nicht jeden Tag perfekt sein. Triff heute eine Entscheidung, für die du dir morgen dankst.“
      </blockquote>
    </main>
  );
}
