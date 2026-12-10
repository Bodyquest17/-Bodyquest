"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, ChevronDown, ChevronLeft, ChevronRight, Clock3, Copy, Leaf, Search, Star } from "lucide-react";
import {
  findMealIdeas, mealCategories, mealPage, mealStyles, readMealFavorites, toggleMealFavorite, type MealCategory, type MealIdea, type MealStyle,
} from "@/lib/healthMealIdeas.mjs";

import { getMealImage } from "@/lib/healthMealImages.mjs";

function RecipeIllustration({ recipeId }: {recipeId: string}) {
  const [unavailable, setUnavailable] = useState(false);
  const image = getMealImage(recipeId);
  if (!image || unavailable) return null;
  return (
    <figure className="mb-1 w-full max-w-xl overflow-hidden rounded-lg border border-accent/20 bg-bg">
      {/* The source is already resized and compressed; no runtime optimization request is needed. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...image} loading="lazy" decoding="async" className="block h-auto w-full" onError={() => setUnavailable(true)} />
      <figcaption className="px-2.5 py-1.5 text-xs text-muted">KI-Serviervorschlag</figcaption>
    </figure>
  );
}

function RecipeIngredientCopy({ meal }: {meal: MealIdea}) {
  const [copyState, setCopyState] = useState<"idle" | "copying" | "copied" | "manual">("idle");
  const manualInput = useRef<HTMLTextAreaElement>(null);
  const inputId = `health-meal-shopping-${meal.id}`;
  const shoppingText = [`${meal.name} · ca. 1 Portion`, ...meal.ingredients.map(item => `- ${item}`)].join("\n");

  useEffect(() => {
    if (copyState === "manual") {
      manualInput.current?.focus();
      manualInput.current?.select();
    }
  }, [copyState]);

  async function copyIngredients() {
    if (copyState === "copying") return;
    setCopyState("copying");
    try {
      await navigator.clipboard.writeText(shoppingText);
      setCopyState("copied");
    } catch {
      setCopyState("manual");
    }
  }

  return (
    <div className="grid gap-1">
      <button type="button" className="btn-ghost min-h-11 w-fit gap-2 px-2.5 text-xs"
        aria-disabled={copyState === "copying"} onClick={copyIngredients}>
        <Copy size={15} aria-hidden="true" /> Zutaten kopieren
      </button>
      <div aria-live="polite" className="text-xs text-muted">
        {copyState === "copied" && "Zutaten kopiert."}
        {copyState === "manual" && "Automatisches Kopieren nicht verfügbar. Kopiere den markierten Text manuell."}
      </div>
      {copyState === "manual" && (
        <textarea id={inputId} ref={manualInput} aria-label="Einkaufsliste zum manuellen Kopieren"
          className="min-w-0 w-full rounded-lg border border-accent/25 bg-bg p-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
          rows={4} readOnly value={shoppingText} onFocus={event => event.currentTarget.select()} />
      )}
    </div>
  );
}

type TimeBudget = "" | "10" | "20" | "30";
const selectedBudget = {"":undefined,"10":10,"20":20,"30":30} as const;

const fieldClass = "min-h-11 w-full min-w-0 rounded-lg border border-accent/25 bg-bg px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent";

export function HealthMealIdeas({ ownerId }: {ownerId:string}) {
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const queryInput = useRef<HTMLInputElement>(null);
  const favoritesToggle = useRef<HTMLButtonElement>(null);
  const favoritesKey = `bodyquest-meal-favorites-v1:${ownerId}`;
  const [category, setCategory] = useState<MealCategory | "all">("all");
  const [style, setStyle] = useState<MealStyle | "all">("all");
  const [query, setQuery] = useState("");
  const [timeBudget, setTimeBudget] = useState<TimeBudget>("");
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const [favorites,setFavorites] = useState<string[]>([]);
  const [ready,setReady] = useState(false);
  const [onlyImages, setOnlyImages] = useState(false);
  const [onlyNew, setOnlyNew] = useState(false);
  const [onlyFavorites,setOnlyFavorites] = useState(false);
  const [storageFailed,setStorageFailed] = useState(false);
  useEffect(()=>{
    try { setFavorites(readMealFavorites(localStorage.getItem(favoritesKey))); }
    catch { setStorageFailed(true); }
    setReady(true);
  },[favoritesKey]);
  const allMatches = findMealIdeas({ query, category, style, maxMinutes: selectedBudget[timeBudget], onlyNew });
  const matches = allMatches.filter(meal => (!onlyFavorites || favorites.includes(meal.id))
    && (!onlyImages || getMealImage(meal.id)));
  const result = mealPage(matches, index);
  const hasFilters = category !== "all" || style !== "all" || query.trim() !== "" || timeBudget !== "" || onlyFavorites || onlyNew || onlyImages;

  function resetResults() {
    setIndex(0);
    setOpen(null);
  }

  function goToPage(next: number) {
    setIndex(next);
    setOpen(null);
    resultsHeading.current?.focus();
  }

  function resetFilters() {
    setCategory("all");
    setStyle("all");
    setTimeBudget("");
    setOnlyFavorites(false);
    setOnlyNew(false);
    setOnlyImages(false);
    setQuery("");
    resetResults();
    queryInput.current?.focus();
  }

  function toggleFavorite(id:string) {
    if (onlyFavorites && favorites.includes(id)) favoritesToggle.current?.focus();
    const next=toggleMealFavorite(favorites,id);
    setFavorites(next);
    try { localStorage.setItem(favoritesKey,JSON.stringify(next)); setStorageFailed(false); }
    catch { setStorageFailed(true); }
  }

  return (
    <section id="health-meals" className="card grid gap-3" aria-labelledby="health-meals-title">
      <header className="grid gap-1">
        <h2 id="health-meals-title" tabIndex={-1} className="flex scroll-m-4 items-center gap-2 text-lg font-semibold">
          <BookOpen size={20} className="shrink-0 text-accent" aria-hidden="true" /> Mahlzeiten & Rezepte
        </h2>
        <p className="text-sm text-muted">Such dir etwas aus. Zutaten und Zubereitung öffnen sich erst beim Tippen.</p>
      </header>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Mahlzeit auswählen">
        {mealCategories.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={category === id}
            onClick={() => { setCategory(id); resetResults(); }}
            className={`${category === id ? "btn-primary" : "btn-ghost"} min-h-11 px-2.5 text-xs`}>
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-1.5">
        <label className="text-xs font-semibold" htmlFor="health-meals-query">Rezept oder Zutat suchen</label>
        <div className="relative">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 text-accent" />
          <input ref={queryInput} id="health-meals-query" type="search" autoComplete="off" maxLength={100} value={query} placeholder="z. B. Reis, Tofu, Linsen"
            className={`${fieldClass} pl-9`} onChange={event => { setQuery(event.target.value); resetResults(); }} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" aria-pressed={onlyNew}
            onClick={() => { setOnlyNew(value => !value); resetResults(); }}
            className={`${onlyNew ? "btn-primary" : "btn-ghost"} min-h-11 px-2.5 text-xs`}>
            Neu hinzugefügt
          </button>
          <button type="button" aria-pressed={onlyImages}
            onClick={() => { setOnlyImages(value => !value); resetResults(); }}
            className={`${onlyImages ? "btn-primary" : "btn-ghost"} min-h-11 px-2.5 text-xs`}>
            Mit Bild
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 items-end gap-2">
        <div className="grid min-w-0 gap-1.5">
          <label className="text-xs font-semibold" htmlFor="health-meals-style">Ernährungsstil</label>
          <select id="health-meals-style" className={fieldClass} value={style}
            onChange={event => { setStyle(event.target.value as MealStyle | "all"); resetResults(); }}>
            {mealStyles.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
        <div className="grid min-w-0 gap-1.5">
          <label className="text-xs font-semibold" htmlFor="health-meals-time">Zeitbudget</label>
          <select id="health-meals-time" className={fieldClass} value={timeBudget}
            onChange={event => { setTimeBudget(event.target.value as TimeBudget); resetResults(); }}>
            <option value="">Zeit egal</option>
            <option value="10">Bis 10 Min.</option>
            <option value="20">Bis 20 Min.</option>
            <option value="30">Bis 30 Min.</option>
          </select>
        </div>
      </div>

      {timeBudget && <p className="text-xs text-muted">Geschätzte Zubereitungszeit. Rezepte mit Ziehzeit über Nacht sind ausgeblendet.</p>}
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted" role="status">{matches.length} {matches.length === 1 ? "Rezept" : "Rezepte"}</p>
        <div className="flex flex-wrap gap-1">
          <button ref={favoritesToggle} type="button" aria-pressed={onlyFavorites} onClick={()=>{setOnlyFavorites(value=>!value);resetResults();}}
            disabled={!ready} className={`${onlyFavorites?"btn-primary":"btn-ghost"} min-h-11 gap-1 px-2 text-xs`}>
            <Star size={15} aria-hidden="true"/> Nur gemerkte Rezepte
          </button>
          {hasFilters && <button className="btn-ghost min-h-11 px-2 text-xs" type="button" onClick={resetFilters}>Filter zurücksetzen</button>}
        </div>
      </div>

      <h3 ref={resultsHeading} tabIndex={-1} className="scroll-m-4 rounded text-sm font-semibold focus:outline focus:outline-2 focus:outline-accent">
        Rezeptauswahl
      </h3>
      {result.items.length ? (
        <ul className="grid gap-2" aria-label="Passende Rezepte">
          {result.items.map(meal => {
            const expanded = meal.id === open;
            const detailId = `health-meal-details-${meal.id}`;
            const styleLabel = mealStyles.find(([id]) => id === meal.style)?.[1];
            const categoryLabel = mealCategories.find(([id]) => id === meal.category)?.[1];
            return (
              <li key={meal.id} className="min-w-0 rounded-xl border border-accent/20 bg-bg">
                <div className="flex min-w-0 items-center gap-1 pr-1">
                <h4 className="min-w-0 flex-1">
                  <button type="button" aria-expanded={expanded} aria-controls={detailId}
                    onClick={() => setOpen(current => current === meal.id ? null : meal.id)}
                    className="flex min-h-14 w-full items-center justify-between gap-2 rounded-xl p-2.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent">
                    <span className="grid min-w-0 gap-1">
                      <span className="break-words text-sm font-semibold">{meal.name}</span>
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                        <span className="inline-flex items-center gap-1"><Clock3 size={13} aria-hidden="true" /> ca. {meal.minutes} Min.{meal.overnight ? " + Ziehzeit" : ""}</span>
                        <span>{categoryLabel}</span>
                        <span className="inline-flex items-center gap-1">{meal.style === "plant" && <Leaf size={13} aria-hidden="true" />}{styleLabel}</span>
                      </span>
                    </span>
                    <ChevronDown size={17} aria-hidden="true" className={`shrink-0 text-accent motion-safe:transition-transform ${expanded ? "rotate-180" : ""}`} />
                  </button>
                </h4>
                <button type="button" disabled={!ready} aria-pressed={favorites.includes(meal.id)}
                  aria-label={`Rezept merken: ${meal.name}`} onClick={()=>toggleFavorite(meal.id)}
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-accent/20 focus-visible:outline focus-visible:outline-accent ${favorites.includes(meal.id)?"text-accent":"text-muted hover:text-paper"}`}>
                  <Star size={19} aria-hidden="true" fill={favorites.includes(meal.id)?"currentColor":"none"}/>
                </button>
                </div>
                <div id={detailId} hidden={!expanded}>
                  {expanded && <div className="grid gap-2 border-t border-accent/15 px-3 py-3 text-sm">
                    <RecipeIllustration recipeId={meal.id} />
                    <p className="font-semibold text-accent">Zutaten · ca. 1 Portion</p>
                    <ul className="list-disc space-y-0.5 pl-5 text-muted">
                      {meal.ingredients.map(ingredient => <li key={ingredient}>{ingredient}</li>)}
                    </ul>
                    <RecipeIngredientCopy meal={meal} />
                    <p className="mt-1 font-semibold text-accent">Zubereitung</p>
                    <ol className="list-decimal space-y-1 pl-5 text-muted">
                      {meal.steps.map(step => <li key={step}>{step}</li>)}
                    </ol>
                    {meal.overnight && <p className="text-xs text-muted">Plus Zeit zum Durchziehen über Nacht.</p>}
                  </div>}
                </div>
              </li>
            );
          })}
        </ul>
      ) : <p className="rounded-lg border border-accent/20 p-3 text-sm text-muted">{onlyFavorites&&!favorites.length?"Noch keine Rezepte gemerkt. Deaktiviere den Filter und tippe auf den Stern neben einem Rezept.":"Keine Treffer. Probier eine andere Zutat oder setz einen Filter zurück."}</p>}

      {result.pages > 1 && <nav aria-label="Rezeptseiten" className="grid grid-cols-[44px_1fr_44px] items-center gap-2 text-center">
        <button type="button" className="btn-ghost min-h-11 px-0 disabled:opacity-40"
          aria-label="Vorherige Rezeptseite" disabled={result.index === 0} onClick={() => goToPage(result.index - 1)}>
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <p className="text-xs text-muted" aria-live="polite">Seite {result.index + 1} von {result.pages}</p>
        <button type="button" className="btn-ghost min-h-11 px-0 disabled:opacity-40"
          aria-label="Nächste Rezeptseite" disabled={result.index + 1 >= result.pages} onClick={() => goToPage(result.index + 1)}>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </nav>}
      {storageFailed && <p role="alert" className="text-xs text-muted">Dieser Browser konnte gemerkte Rezepte nicht dauerhaft speichern.</p>}
      <p className="text-xs text-muted">Gemerkte Rezepte bleiben in diesem Browser pro Konto. Rezeptideen werden nicht ins Tagebuch übernommen. Prüfe bei Allergien auch die Angaben auf der Packung.</p>
    </section>
  );
}
