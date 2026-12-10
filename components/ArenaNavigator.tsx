import { Activity, ArrowDown, Bandage, BookOpen, ChevronDown, Dumbbell, Footprints, House, LayoutGrid, ListChecks, Move, Play, Timer, Zap, type LucideIcon } from "lucide-react";

type Category = {id:string;name:string};

const categoryVisuals: Record<string,{ Icon:LucideIcon; detail?:string }> = {
  all: {Icon:LayoutGrid},
  gym: {Icon:Dumbbell},
  bodyweight: {Icon:House, detail:"Zuhause"},
  calisthenics: {Icon:Activity},
  quick: {Icon:Zap},
  cardio: {Icon:Footprints},
  functional: {Icon:Move},
  recovery: {Icon:Activity},
  stretching: {Icon:Timer},
  regeneration: {Icon:Bandage},
};
const strengthOrder = ["all","gym","bodyweight","calisthenics"];
const movementOrder = ["quick","cardio","functional","recovery","stretching","regeneration"];

export function ArenaQuickAccess({canBuild, onResume}: {canBuild:boolean; onResume?:()=>void}) {
  return <section aria-label="Schnelleinstieg" className="card grid gap-3 border-accent/25 bg-gradient-to-br from-accent/10 via-transparent to-transparent">
    {onResume && <button type="button" className="btn-primary min-h-11 w-full gap-2" onClick={onResume}>
      <Play size={16} aria-hidden="true"/> Laufendes Workout öffnen
    </button>}
    <nav aria-label="Training, Vorlagen und Übungsbibliothek" className={`grid gap-1.5 ${canBuild?"grid-cols-3":"grid-cols-2"}`}>
      {canBuild && <a className="btn-ghost flex min-h-11 min-w-0 flex-col gap-1 rounded-xl px-1 py-2 text-[0.7rem] font-semibold sm:flex-row sm:text-sm" href="#arena-workout-builder">
        <Dumbbell size={17} aria-hidden="true"/> Workout
      </a>}
      <a className="btn-ghost flex min-h-11 min-w-0 flex-col gap-1 rounded-xl px-1 py-2 text-[0.7rem] font-semibold sm:flex-row sm:text-sm" href="#arena-workout-templates"
        onClick={()=>{const templates=document.getElementById("arena-workout-templates");if(templates instanceof HTMLDetailsElement) templates.open=true;}}>
        <ListChecks size={17} aria-hidden="true"/> Vorlagen
      </a>
      <a className="btn-ghost flex min-h-11 min-w-0 flex-col gap-1 rounded-xl px-1 py-2 text-[0.7rem] font-semibold sm:flex-row sm:text-sm" href="#arena-exercise-tools">
        <BookOpen size={17} aria-hidden="true"/> Übungen
      </a>
    </nav>
    <p className="flex items-start gap-1.5 text-xs leading-relaxed text-muted"><ArrowDown size={14} className="mt-0.5 shrink-0 text-accent" aria-hidden="true"/> In der Bibliothek: Bewegungsbilder, Muskelgrafiken und verfügbare Technikvideos.</p>
  </section>;
}

export function ArenaCategoryNavigator({categories,selected,disabled,onSelect,language,direction}:{
  categories:Category[];selected:string;disabled:boolean;onSelect:(category:string)=>void;language:string;direction:"ltr"|"rtl";
}) {
  const nameById=new Map(categories.map(item=>[item.id,item.name]));
  function buttons(ids:string[]) {
    return ids.map(id=>{
      const label=nameById.get(id);
      if(!label) return null;
      const {Icon,detail}=categoryVisuals[id];
      const localized=id==="stretching"||id==="functional";
      return <button key={id} type="button" disabled={disabled} onClick={()=>onSelect(id)}
        aria-pressed={selected===id} lang={localized?language:undefined} dir={localized?direction:undefined}
        className={`min-h-11 min-w-0 rounded-xl border p-2 text-start text-xs font-semibold leading-snug outline-offset-2 focus-visible:outline focus-visible:outline-accent disabled:opacity-50 sm:text-sm ${selected===id?"border-accent/70 bg-accent/15 text-accent":"border-white/10 bg-white/5 text-inherit hover:border-accent/40"}`}>
        <span className="flex items-center gap-1.5"><Icon size={16} className="shrink-0 text-accent" aria-hidden="true"/><span className="min-w-0 [overflow-wrap:anywhere]">{label}</span></span>
        {detail&&<span className="ml-[1.375rem] block text-[0.65rem] font-normal text-muted" aria-hidden="true">{detail}</span>}
      </button>;
    });
  }
  return <div className="grid gap-2" role="group" aria-label="Arena-Kategorien">
    <div role="group" aria-label="Krafttraining" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">{buttons(strengthOrder)}</div>
    <details open className="group rounded-xl border border-accent/20 bg-accent/5 p-2">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg px-1 text-sm font-semibold focus-visible:outline focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
        <Activity size={17} className="shrink-0 text-accent" aria-hidden="true"/>
        <span>Bewegung &amp; Erholung</span>
        <ChevronDown size={17} aria-hidden="true" className="ml-auto shrink-0 text-accent group-open:rotate-180"/>
      </summary>
      <div role="group" aria-label="Bewegung und Erholung" className="mt-1 grid grid-cols-3 gap-1.5 lg:grid-cols-6">{buttons(movementOrder)}</div>
    </details>
  </div>;
}
