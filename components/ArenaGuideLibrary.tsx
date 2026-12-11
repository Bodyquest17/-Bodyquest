"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import { arenaExerciseName } from "@/lib/arenaExerciseName.mjs";
import { ArenaExerciseTechnique } from "@/components/ArenaExerciseTechnique";
import { ArenaExerciseDetails } from "@/components/ExerciseAnatomy";
import { arenaGuide, type ArenaGuideEntry } from "@/lib/arenaGuide.mjs";
import { readGuideFavorites, selectGuideFavorites, toggleGuideFavorite } from "@/lib/arenaGuideFavorites.mjs";

type Props = {
  userId: string | null;
  entries: ArenaGuideEntry[];
  visibleCount: number;
  recovery: boolean;
  onMore: () => void;
  onResetCount: () => void;
};

export function ArenaGuideLibrary({userId,entries,visibleCount,recovery,onMore,onResetCount}: Props) {
  const {language}=useBodyQuestLocale();
  const key = userId ? `bodyquest-arena-guide-favorites:${userId}` : "";
  const [favorites,setFavorites] = useState<string[]>([]);
  const [loaded,setLoaded] = useState(false);
  const [onlySaved,setOnlySaved] = useState(false);
  const [note,setNote] = useState("");

  useEffect(() => {
    if (!key) return;
    try { setFavorites(readGuideFavorites(localStorage.getItem(key))); }
    catch { setFavorites([]); }
    setLoaded(true);
  },[key]);

  function toggle(slug: string) {
    if (!key || !loaded) return;
    const updated = toggleGuideFavorite(favorites, slug);
    setFavorites(updated);
    try {
      localStorage.setItem(key,JSON.stringify(updated));
      setNote("");
    } catch { setNote("Änderung gilt nur für diese Ansicht. Der Browser konnte sie nicht speichern."); }
  }

  function showSaved(value: boolean) {
    setOnlySaved(value);
    onResetCount();
  }

  const shown = onlySaved ? selectGuideFavorites(entries,favorites) : entries;
  return <section aria-labelledby="arena-exercise-guide" className="card space-y-3" data-bodyquest-guide-favorites>
    <h2 id="arena-exercise-guide" className="scroll-m-4 font-display text-xl font-bold">Übungsbibliothek</h2>
    <p className="text-sm text-muted">{shown.length} von {arenaGuide.length} Anleitungen. Zum Nachschlagen und Ausprobieren, ohne Trainingseintrag oder XP.</p>
    {!!key && <div className="flex flex-wrap items-center gap-2">
      <button type="button" className={`${onlySaved ? "btn-primary" : "btn-ghost"} min-h-11 gap-2 px-3 text-xs`} disabled={!loaded}
        aria-pressed={onlySaved} onClick={()=>showSaved(!onlySaved)}>
        <Star size={15} aria-hidden="true" /> Nur Favoriten ({favorites.length})
      </button>
      <p className="text-xs text-muted">Nur in diesem Browser gespeichert.</p>
    </div>}
    {note&&<p role="status" className="text-xs text-muted">{note}</p>}
    {shown.length===0&&<div className="rounded-xl border border-accent/20 p-3 text-sm text-muted">
      <p>{onlySaved ? favorites.length ? "Keine Favoriten passen zur Suche oder Kategorie." : "Noch keine Favoriten. Tippe bei einer Anleitung auf den Stern." : "Keine Anleitungen zur aktuellen Suche gefunden."}</p>
      {onlySaved&&<button type="button" className="btn-ghost mt-2 min-h-11 px-2.5 text-xs" onClick={()=>showSaved(false)}>Alle Anleitungen zeigen</button>}
    </div>}
    <div className="grid gap-2 sm:grid-cols-2">
      {shown.slice(0,visibleCount).map(item=>{
        const name = arenaExerciseName(item, language);
        const marked = favorites.includes(item.slug);
        return <article key={item.slug} className="flex min-w-0 items-start gap-1 rounded-xl border border-accent/20">
          <ArenaExerciseDetails directLink slug={item.slug} label={name} className="min-w-0 flex-1 p-3 text-sm" summaryClassName="cursor-pointer break-words font-semibold text-accent">
            <p className="mt-2 text-xs text-muted">{item.category} · {item.muscle} · {item.equipment}</p>
            <div className="mt-2"><ArenaExerciseTechnique slug={item.slug} instructions={item.instructions} cue={item.cue}/></div>
            {item.source&&<a href={item.source} rel="noopener noreferrer" target="_blank" className="mt-2 inline-block text-xs text-accent underline">Fachquelle zur Bewegung</a>}
          </ArenaExerciseDetails>
          {!!key && <button type="button" className="grid h-11 min-w-11 shrink-0 place-items-center rounded-lg text-accent hover:bg-accent/10 focus-visible:outline focus-visible:outline-accent"
            aria-label={`Favorit: ${name}`} aria-pressed={marked} disabled={!loaded} onClick={()=>toggle(item.slug)}>
            <Star size={19} fill={marked ? "currentColor" : "none"} aria-hidden="true" />
          </button>}
        </article>;
      })}
    </div>
    {visibleCount<shown.length&&<button type="button" className="btn-ghost w-full" onClick={onMore}>Mehr Anleitungen anzeigen</button>}
    <p className="text-xs text-muted">Allgemeine Übungen für gesunde Erwachsene. Bei Schmerzen oder Schwindel abbrechen. <a href="https://www.nhs.uk/live-well/exercise/strength-and-flex-exercise-plan-how-to-videos/" target="_blank" rel="noopener noreferrer" className="text-accent underline">NHS: Kraft und Beweglichkeit</a>{recovery&&<> · <a href="https://www.nhs.uk/live-well/exercise/how-to-stretch-after-exercising/" target="_blank" rel="noopener noreferrer" className="text-accent underline">NHS: Cool-down und Dehnen</a></>}</p>
  </section>;
}
