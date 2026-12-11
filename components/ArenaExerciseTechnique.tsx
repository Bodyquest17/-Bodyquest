"use client";
import { arenaGymAnatomyNotes, getArenaGymTechnique } from "@/lib/arenaGymTechnique.mjs";
import { arenaGymTechniqueNoteLocale, getArenaGymTechniqueLocale } from "@/lib/arenaGymTechniqueLocale.mjs";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import type { HomeLanguage } from "@/lib/home-locale";

const copy:Record<HomeLanguage,readonly [string,string]> = {
 de:["Anleitung auf Deutsch","Fachquelle"],
 en:["Instructions in German","Source"],
 tr:["Talimatlar Almanca","Kaynak"],
 ar:["التعليمات بالألمانية","المصدر"],
 fr:["Instructions en allemand","Source"],
 es:["Instrucciones en alemán","Fuente"],
 it:["Istruzioni in tedesco","Fonte"],
 pl:["Instrukcja po niemiecku","Źródło"],
 uk:["Інструкція німецькою","Джерело"],
 ru:["Инструкция на немецком","Источник"],
};
export function ArenaExerciseTechnique({slug,instructions,cue}:{slug:string;instructions:string;cue:string}) {
  const {language,direction}=useBodyQuestLocale();
  const localized=getArenaGymTechniqueLocale(slug,language);
  const technique=localized??getArenaGymTechnique(slug);
  const contentLanguage=localized?language:"de";
  const note=arenaGymAnatomyNotes[slug];
  const localizedNote=language==="en"||language==="ru"?arenaGymTechniqueNoteLocale[language][slug]:undefined;
  const [german,source]=copy[language];
  return <div data-arena-technique-text lang={language} dir={direction} className="space-y-2 break-words">
    {contentLanguage!==language&&<p className="text-xs text-muted" data-arena-technique-fallback>{german}</p>}
    <div lang={contentLanguage} dir="ltr" className="space-y-2">
      {technique
        ? <ol className="list-decimal space-y-1 ps-5">{technique.steps.map(step=><li key={step}>{step}</li>)}</ol>
        : <p>{instructions}</p>}
      <p className="text-sm text-amber-200">{technique?.cue??cue}</p>
    </div>
    {note&&<p className="text-xs text-muted"><span lang={localizedNote?language:"de"} dir="ltr">{localizedNote??note.note}</span> <a href={note.source} target="_blank" rel="noopener noreferrer" className="text-accent underline">{source}</a></p>}
  </div>;
}
