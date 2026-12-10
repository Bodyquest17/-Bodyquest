"use client";

import { useId, useMemo, useRef, useState, type MouseEvent } from "react";
import { BookOpen, ChevronRight, MessageCircle, Search, X } from "lucide-react";
import { consultHealthLexicon, findHealthEntries, healthCategories, type HealthCategory, type HealthEntry } from "@/lib/healthLexicon.mjs";

import {searchDiaryDrinks,type DrinkChoice} from "@/lib/healthDrinks.mjs";
import { catalogSupplementName, searchSupplements, supplementCatalog, type CatalogSupplement } from "@/lib/supplement-catalog.mjs";
import { findBasicFoods, foodCatalogCount, foodCategories, type FoodCategory, type BasicFood } from "@/lib/healthFoodCatalog.mjs";
import { coachTopics, getCoachQuestions, type CoachTopic } from "@/lib/healthCoachQuestions.mjs";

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
  const searchId = `${instance}-search`;
  const inputId = compact ? `${instance}-question` : "health-lex-question";
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<ReturnType<typeof consultHealthLexicon> | null>(null);

  const [topic, setTopic] = useState<CoachTopic>("all");
  const [search, setSearch] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const questionBrowser = useRef<HTMLDetailsElement>(null);
  const questionList = useRef<HTMLUListElement>(null);
  const answer = useRef<HTMLDivElement>(null);
  const suggested = getCoachQuestions(topic, search);

  function filterQuestions(value: string) {
    setSearch(value);
    questionList.current?.scrollTo({ top: 0 });
  }

  function chooseQuestion(value: string, entry: HealthEntry) {
    setQuestion(value);
    // Suggestions are fixed editorial entries. Free text still goes through safety routing.
    setResult({ mode: "match", entries: [entry] });
    if (questionBrowser.current) questionBrowser.current.open = false;
    requestAnimationFrame(() => answer.current?.focus());
  }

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
      <details ref={questionBrowser} className="rounded-xl border border-accent/25 bg-accent/5 p-2.5" data-bodyquest-coach-questions>
        <summary className="min-h-11 cursor-pointer rounded-lg py-3 text-sm font-semibold text-accent focus-visible:outline focus-visible:outline-accent">
          Alle Fragen entdecken <span className="ml-1 text-xs text-muted">({getCoachQuestions().length})</span>
        </summary>
        <div className="grid gap-2 pb-1">
          <label htmlFor={searchId} className="flex items-center gap-1.5 px-1 text-sm font-semibold">
            <Search size={15} aria-hidden="true" /> Fragen suchen
          </label>
          <div className="relative">
            <input ref={searchInput} id={searchId} type="search" value={search} maxLength={100}
              onChange={event => filterQuestions(event.target.value)} autoComplete="off" spellCheck={false}
              placeholder="Z. B. IsoClear oder Muskelkater" className="field min-h-11 w-full pr-12 [&::-webkit-search-cancel-button]:appearance-none"
              data-bodyquest-coach-search />
            {search && <button type="button" aria-label="Suche leeren"
              onClick={() => { filterQuestions(""); searchInput.current?.focus(); }}
              className="absolute inset-y-0 right-0 grid min-w-11 place-items-center rounded-lg text-muted hover:text-accent focus-visible:outline focus-visible:outline-accent">
              <X size={16} aria-hidden="true" />
            </button>}
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Themen für Fragen">
            {(Object.entries(coachTopics) as [CoachTopic, string][]).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={topic === id}
                onClick={() => { setTopic(id); questionList.current?.scrollTo({ top: 0 }); }}
                className={`${topic === id ? "btn-primary" : "btn-ghost"} min-h-11 px-2.5 text-xs`}>{label}</button>
            ))}
          </div>
          <p role="status" className="px-1 text-xs text-muted">{suggested.length === 0 ? "Keine passenden Fragen." : suggested.length === 1 ? "1 Frage" : `${suggested.length} Fragen`}</p>
          {suggested.length === 0 && topic !== "all" && <button type="button" onClick={() => { setTopic("all"); searchInput.current?.focus(); }}
            className="btn-ghost min-h-11 px-2.5 text-xs">In allen Themen suchen</button>}
          {suggested.length > 0 && <ul ref={questionList} aria-label="Vorgeschlagene Fragen" className="max-h-52 divide-y divide-accent/15 overflow-y-auto rounded-lg border border-accent/20 bg-bg">
            {suggested.map(({ question: text, entry }) => (
              <li key={entry.id}>
                <button type="button" onClick={() => chooseQuestion(text, entry)}
                  className="flex min-h-11 w-full items-center justify-between gap-2 px-2.5 py-2 text-left text-sm motion-safe:transition-colors hover:bg-accent/10 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
                  <span>{text}</span><ChevronRight size={15} className="shrink-0 text-accent" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>}
        </div>
      </details>
      {result && (
        <div ref={answer} tabIndex={-1} role="region" className="scroll-m-14 space-y-3 rounded-xl border border-accent/25 bg-accent/5 p-3" aria-label="Antwort vom Health-Coach" aria-live="polite">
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

export function HealthLexicon({ onChooseFood,onChooseDrink,onOpenDrinks,onOpenSupplements }: {
  onChooseFood: (event: MouseEvent<HTMLAnchorElement>, food: BasicFood) => void;
  onChooseDrink: (event: MouseEvent<HTMLAnchorElement>, drink: DrinkChoice) => void;
  onOpenDrinks: (event: MouseEvent<HTMLAnchorElement>) => void;
  onOpenSupplements: (event: MouseEvent<HTMLAnchorElement>, supplement?:CatalogSupplement) => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<HealthCategory>("all");
  const [expanded, setExpanded] = useState(false);
  const entries = findHealthEntries(query, category);
  const visible = expanded ? entries : entries.slice(0, 5);
  const [foodLimit, setFoodLimit] = useState(4);
  const [foodCategory, setFoodCategory] = useState<FoodCategory>("all");
  const [supplementLimit, setSupplementLimit] = useState(4);
  const supplements = useMemo(() => query.trim().length >= 2 && (category === "all" || category === "supplements")
    ? searchSupplements(query).flatMap(group=>group.matches) : [], [query, category]);
  const drinks = useMemo(() => query.trim().length >= 2 && (category === "all" || category === "nutrition")
    ? searchDiaryDrinks(query).filter(item=>item.basis==="per100ml"&&item.source?.kind==="label") : [], [query, category]);
  const foods = useMemo(() => query.trim().length >= 2 && (category === "all" || category === "nutrition")
    ? findBasicFoods(foodCategory, query) : [], [query, category, foodCategory]);

  return (
    <section className="card grid gap-4" aria-labelledby="health-lexicon">
      <header>
        <h2 id="health-lexicon" tabIndex={-1} className="flex scroll-m-4 items-center gap-2 text-xl font-semibold"><BookOpen className="text-accent" aria-hidden="true" /> Health-Lexikon</h2>
        <p className="mt-1 text-sm text-muted">Fachwissen zu Ernährung, Supplements, Training und Erholung. Suche in {foodCatalogCount.toLocaleString("de-DE")} Lebensmitteln und {supplementCatalog.length} Supplement-Varianten. Referenzwerte und Markenprodukte bleiben getrennt.</p>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Lexikon-Themen">
        {(Object.entries(healthCategories) as [HealthCategory, string][]).map(([id, label]) => (
          <button key={id} type="button" onClick={() => { setCategory(id); setExpanded(false); setFoodLimit(4); setSupplementLimit(4); }}
            className={`${category === id ? "btn-primary" : "btn-ghost"} px-3 text-sm`} aria-pressed={category === id}>{label}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" aria-label="Markenkataloge">
        <a href="#health-water" onClick={onOpenDrinks} className="btn-ghost min-h-11 text-xs">Getränke-Katalog</a>
        <a href="#health-supplements" onClick={event=>onOpenSupplements(event)} className="btn-ghost min-h-11 text-xs">Supplement-Katalog</a>
      </div>
      <label htmlFor="health-lex-search" className="flex items-center gap-2 text-sm font-semibold"><Search size={16} aria-hidden="true" /> Stichwort suchen</label>
      <input id="health-lex-search" type="search" value={query} onChange={event => { setQuery(event.target.value); setExpanded(false); setFoodLimit(4); setSupplementLimit(4); }}
        maxLength={120} className="field" placeholder="Kreatin, Wasser, Schlaf …" />
      {!query.trim() && (category==="all"||category==="nutrition") && <div role="group" aria-label="Lebensmittel direkt suchen" className="flex flex-wrap gap-2">
        {["Reis gekocht","Magerquark natur","Linsennudeln","Vanille Proteinpudding"].map(example=>
          <button key={example} type="button" className="btn-ghost min-h-11 px-2.5 text-xs" onClick={()=>{
            setFoodCategory("all"); setQuery(example); setExpanded(false); setFoodLimit(4); setSupplementLimit(4);
            document.getElementById("health-lex-search")?.focus();
          }}>{example}</button>)}
      </div>}
      {query.trim().length>=2 && (category==="all"||category==="nutrition") && <label className="grid gap-1 text-xs">
        Lebensmittel-Kategorie
        <select className="field min-h-11 w-full min-w-0" value={foodCategory}
          onChange={event=>{setFoodCategory(event.target.value as FoodCategory);setFoodLimit(4);}}>
          {Object.entries(foodCategories).map(([id,label])=><option key={id} value={id}>{label}</option>)}
        </select>
      </label>}
      {supplements.length > 0 && <section data-bodyquest-lex-supplement-results className="grid gap-1 rounded-xl border border-accent/20 p-3" aria-labelledby="lex-supplement-results">
        <h3 id="lex-supplement-results" className="font-semibold">Marken-Supplements · {supplements.length} Treffer</h3>
        {supplements.slice(0,supplementLimit).map(item=><a key={item.id} href="#health-supplements"
          onClick={event=>onOpenSupplements(event,item)} className="min-h-11 break-words py-1 text-sm text-accent underline underline-offset-2">{catalogSupplementName(item)}</a>)}
        {supplements.length > 4 && <button className="btn-ghost min-h-11" type="button"
          onClick={()=>setSupplementLimit(supplementLimit>=supplements.length?4:supplementLimit+8)}>
          {supplementLimit>=supplements.length?"Weniger Supplement-Varianten":"Weitere Supplement-Varianten"}
        </button>}
      </section>}
      {drinks.length > 0 && <section className="grid gap-1 rounded-xl border border-accent/20 p-3" aria-labelledby="lex-drink-results" data-bodyquest-lex-drink-results>
        <h3 id="lex-drink-results" className="font-semibold">Markengetränke</h3>
        {drinks.slice(0,4).map(drink=><a key={drink.name} href="#health-water"
          onClick={event => onChooseDrink(event,drink)} className="min-h-11 break-words py-1 text-sm text-accent underline underline-offset-2">{drink.name}</a>)}
      </section>}
      {foods.length > 0 && <section className="grid gap-2 rounded-xl border border-accent/20 p-3" aria-labelledby="lex-food-results">
        <h3 id="lex-food-results" className="font-semibold">Lebensmittel · {foods.length} Treffer</h3>
        {foods.slice(0, foodLimit).map(food => <a key={food.name} href="#health-food"
          onClick={event => onChooseFood(event, food)} className="min-h-11 break-words py-1 text-sm text-accent underline underline-offset-2">{food.name}</a>)}
        {foods.length > 4 && <button className="btn-ghost" type="button"
          onClick={() => setFoodLimit(foodLimit >= foods.length ? 4 : foodLimit + 8)}>
          {foodLimit >= foods.length ? "Weniger Lebensmittel" : "Weitere Lebensmittel"}
        </button>}
      </section>}
      <p aria-live="polite" className="text-xs text-muted">{entries.length === 0 ? "Keine passenden Wissensartikel" : `${entries.length} ${entries.length === 1 ? "Eintrag" : "Einträge"}`}</p>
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
