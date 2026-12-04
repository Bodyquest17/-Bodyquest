"use client";

import { useId, useState } from "react";
import { BookOpen, MessageCircle, Search } from "lucide-react";
import { consultHealthLexicon, findHealthEntries, healthCategories, type HealthCategory, type HealthEntry } from "@/lib/healthLexicon.mjs";

const quick = ["Hilft Kreatin beim Krafttraining?", "Was bedeutet Muskelkater?", "Wie oft sollte ich trainieren?", "Brauche ich Whey?"];
const moreQuick = ["Wie wärme ich mich auf?", "Wie lange zwischen den Sätzen pausieren?", "Brauche ich einen Ruhetag?", "Was ist der Sprechtest?", "Wie esse ich ausgewogen?", "Wie finde ich eine Schlafroutine?"];

function EntryBody({ entry }: { entry: HealthEntry }) {
  return (
    <div className="space-y-2 text-sm leading-relaxed">
      <p>{entry.answer}</p>
      <p className="text-muted"><strong>Praxis:</strong> {entry.tip}</p>
      <ul className="space-y-1">
        {entry.sources.map(source => (
          <li key={source.href}><a href={source.href} target="_blank" rel="noopener noreferrer" className="inline-block py-1 text-accent underline underline-offset-2">{source.label}</a></li>
        ))}
      </ul>
    </div>
  );
}

export function HealthCoach({ compact = false }: { compact?: boolean }) {
  const instance = useId();
  const inputId = compact ? `${instance}-question` : "health-lex-question";
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<ReturnType<typeof consultHealthLexicon> | null>(null);

  function ask(value: string) {
    setQuestion(value);
    setResult(consultHealthLexicon(value));
  }

  return (
    <section className={compact ? "grid gap-3 p-3" : "card grid gap-3"}
      aria-labelledby={compact ? undefined : "health-coach"} aria-label={compact ? "Fragen stellen" : undefined}>
      <header>
        {!compact &&
        <h2 id="health-coach" tabIndex={-1} className="flex scroll-m-4 items-center gap-2 text-xl font-semibold">
          <MessageCircle className="text-accent" aria-hidden="true" /> BodyQuest Health-Coach
        </h2>}
        <p className="mt-1 text-sm text-muted">Stell eine Frage zu Training, Ernährung, Supplements oder Erholung.</p>
      </header>
      <form onSubmit={event => { event.preventDefault(); if (question.trim()) ask(question); }} className="grid gap-2">
        <label htmlFor={inputId} className="text-sm font-semibold">Deine Fitness- oder Ernährungsfrage</label>
        <input id={inputId} value={question} onChange={event => { setQuestion(event.target.value); setResult(null); }}
          maxLength={240} autoComplete="off" spellCheck={false} placeholder="Z. B. Was bringt Kreatin?" className="field" />
        <button type="submit" className="btn-primary" disabled={!question.trim()}>Frage stellen</button>
      </form>
      <div className="flex flex-wrap gap-2">
        {quick.map(text => <button key={text} type="button" className="btn-ghost px-2.5 text-xs" onClick={() => ask(text)}>{text}</button>)}
      </div>
      <details className="rounded-lg border border-accent/20 p-2.5">
        <summary className="cursor-pointer text-sm font-semibold">Mehr Fragen entdecken</summary>
        <div className="mt-2 flex flex-wrap gap-2">
          {moreQuick.map(text => <button key={text} type="button" className="btn-ghost min-h-11 px-2.5 text-xs" onClick={() => ask(text)}>{text}</button>)}
        </div>
      </details>
      {result && (
        <div className="space-y-3 rounded-xl border border-accent/25 bg-accent/5 p-3" aria-label="Antwort vom Health-Coach" aria-live="polite">
          {result.mode === "urgent" && <p className="rounded-lg border border-amber-400/40 p-3 text-sm">Wenn du gerade starke Brustschmerzen, schwere Atemnot oder andere akute Notfallzeichen hast, ruf in Deutschland den Notruf 112. Dieses Lexikon kann die Situation nicht einschätzen. <a href="https://gesund.bund.de/notfallnummern" target="_blank" rel="noopener noreferrer" className="text-accent underline">Notruf-Informationen</a></p>}
          {result.mode === "care" && <p className="text-sm">Bei Beschwerden, Medikamenten oder einem möglichen Mangel ist eine persönliche Abklärung sinnvoll. Das Lexikon stellt keine Diagnosen und gibt keine individuellen Einnahmeempfehlungen.</p>}
          {result.mode === "unknown" && <p className="text-sm">Dazu habe ich keine passende belegte Antwort. Versuch ein Stichwort wie „Kreatin“, „Schlaf“ oder „Kohlenhydrate“.</p>}
          {result.entries.slice(0, 1).map(entry => (
            <article key={entry.id} className="space-y-2 rounded-lg border border-accent/20 p-3">
              <h3 className="font-semibold">{entry.title}</h3>
              <EntryBody entry={entry} />
            </article>
          ))}
        </div>
      )}
      <p className="text-xs leading-relaxed text-muted">Antworten aus dem Health-Lexikon, keine Live-KI. Deine Frage bleibt in diesem Tab. Keine Diagnosen oder persönliche Behandlungsempfehlungen.</p>
    </section>
  );
}

export function HealthLexicon() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<HealthCategory>("all");
  const [expanded, setExpanded] = useState(false);
  const entries = findHealthEntries(query, category);
  const visible = expanded ? entries : entries.slice(0, 5);

  return (
    <section className="card grid gap-4" aria-labelledby="health-lexicon">
      <header>
        <h2 id="health-lexicon" tabIndex={-1} className="flex scroll-m-4 items-center gap-2 text-xl font-semibold"><BookOpen className="text-accent" aria-hidden="true" /> Health-Lexikon</h2>
        <p className="mt-1 text-sm text-muted">Kurz erklärt und mit Fachquellen: Ernährung, Supplements, Training und Erholung.</p>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Lexikon-Themen">
        {(Object.entries(healthCategories) as [HealthCategory, string][]).map(([id, label]) => (
          <button key={id} type="button" onClick={() => { setCategory(id); setExpanded(false); }}
            className={`${category === id ? "btn-primary" : "btn-ghost"} px-3 text-sm`} aria-pressed={category === id}>{label}</button>
        ))}
      </div>
      <label htmlFor="health-lex-search" className="flex items-center gap-2 text-sm font-semibold"><Search size={16} aria-hidden="true" /> Stichwort suchen</label>
      <input id="health-lex-search" type="search" value={query} onChange={event => { setQuery(event.target.value); setExpanded(false); }}
        maxLength={120} className="field" placeholder="Kreatin, Wasser, Schlaf …" />
      <p aria-live="polite" className="text-xs text-muted">{entries.length === 0 ? "Keine passenden Einträge" : `${entries.length} ${entries.length === 1 ? "Eintrag" : "Einträge"}`}</p>
      <div className="grid gap-2">
        {visible.map(entry => (
          <details key={entry.id} className="rounded-xl border border-accent/20 p-3">
            <summary className="cursor-pointer font-semibold text-accent">{entry.title}</summary>
            <div className="mt-2"><EntryBody entry={entry} /></div>
          </details>
        ))}
      </div>
      {entries.length > 5 && <button className="btn-ghost" type="button" onClick={() => setExpanded(value => !value)}>{expanded ? "Weniger anzeigen" : `Alle ${entries.length} Einträge anzeigen`}</button>}
      <p className="text-xs text-muted">Allgemeine Informationen für Erwachsene. Kein Ersatz für ärztliche Beratung.</p>
    </section>
  );
}
