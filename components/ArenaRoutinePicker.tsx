"use client";

import { useMemo, useRef, useState } from "react";
import { Check, ListStart } from "lucide-react";
import { ARENA_PLAN_COPY, ARENA_PLAN_DURATION_COPY, ARENA_PLAN_SEARCH_COPY, ARENA_PLAN_SECTIONS, ARENA_STARTER_FILTER_COPY, arenaPlanDuration, arenaPlanNumber, type ArenaPlanSection } from "@/lib/arena-plan-locale";
import { homeDirection, type HomeLanguage } from "@/lib/home-locale";
import { ArenaGuidePlanPicker } from "@/components/ArenaGuidePlanPicker";
import {guidePlanGroups,guidePlanMinutes,type GuidePlanCategory} from "@/lib/arenaGuidePlans.mjs";
import {arenaGuide} from "@/lib/arenaGuide.mjs";
import {makeArenaPlanSearchIndex,searchArenaPlans,isArenaStarterPlan} from "@/lib/arenaPlanSearch.mjs";
import { SavedArenaWorkouts } from "@/components/SavedArenaWorkouts";
import { starterExercises, type Exercise } from "@/lib/arenaExercises";
import {
  arenaRoutines,filterArenaRoutines,routineEquipment,routineExercises,routineGoals,
  type ArenaRoutine,type RoutineEquipment,type RoutineGoal,
} from "@/lib/arenaRoutines.mjs";

const timeOptions = ["all","10","15","25","35"] as const;
type PlanTime=typeof timeOptions[number];
const field = "field min-h-11 w-full min-w-0 text-sm";
export type { ArenaPlanSection } from "@/lib/arena-plan-locale";
type Props = {chosen:Exercise[];canAdd:boolean;onAdd:(exercises:Exercise[])=>void;ownerId:string|null};

const guideExerciseNames=new Map(arenaGuide.map(item=>[item.slug,item.name]));
const strengthIndex=makeArenaPlanSearchIndex(arenaRoutines,item=>[
  item.label,item.level,item.gear,item.description,routineGoals[item.goal],
  ...routineExercises(item,starterExercises).map(exercise=>exercise.name),
]);
const guideIndexes={
  mobility:makeArenaPlanSearchIndex(guidePlanGroups.mobility,guideFields),
  cardio:makeArenaPlanSearchIndex(guidePlanGroups.cardio,guideFields),
  regeneration:makeArenaPlanSearchIndex(guidePlanGroups.regeneration,guideFields),
};
function guideFields(item:{label:string;level:string;gear:string;steps:{slug:string}[]}){
  return [item.label,item.level,item.gear,...item.steps.map(step=>guideExerciseNames.get(step.slug))];
}

export function ArenaRoutinePicker({section,onSection,language,...props}:Props&{section:ArenaPlanSection;onSection:(s:ArenaPlanSection)=>void;language:HomeLanguage}) {
  const [summary,intro,group,...labels]=ARENA_PLAN_COPY[language];
  const strength = section==="home"||section==="gym";
  const [query,setQuery]=useState("");
  const [maxMinutes,setMaxMinutes]=useState<PlanTime>("all");
  const [starterOnly,setStarterOnly]=useState(false);
  const input=useRef<HTMLInputElement>(null);
  const [searchLabel,searchHint,clearLabel]=ARENA_PLAN_SEARCH_COPY[language];
  const numbers=arenaPlanNumber(language);
  const [durationLabel,allTimes,upTo,timeHint]=ARENA_PLAN_DURATION_COPY[language];
  const [starterLabel,starterHint]=ARENA_STARTER_FILTER_COPY[language];
  const filteredView=!!query.trim()||maxMinutes!=="all"||starterOnly;
  const filtered=useMemo(()=>{
    const fits=(minutes:number)=>maxMinutes==="all"||minutes<=Number(maxMinutes);
    const fitsLevel=(item:{level:string})=>!starterOnly||isArenaStarterPlan(item);
    const routines=searchArenaPlans(strengthIndex,query).filter(item=>fits(item.minutes[1])&&fitsLevel(item));
    const guides=(category:GuidePlanCategory)=>searchArenaPlans(guideIndexes[category],query).filter(item=>fits(guidePlanMinutes(item))&&fitsLevel(item));
    return {routines,mobility:guides("mobility"),cardio:guides("cardio"),regeneration:guides("regeneration")};
  },[query,maxMinutes,starterOnly]);
  return <details id="arena-workout-templates" lang={language} dir={homeDirection(language)} className="card scroll-m-4">
    <summary className="min-h-11 cursor-pointer py-2 font-semibold text-accent"><ListStart size={18} aria-hidden="true" className="me-2 inline"/> {summary}</summary>
    <div className="mt-2 grid gap-2.5">
      <p className="text-sm text-muted">{intro}</p>
      <div className="grid gap-1">
        <label className="grid gap-1 text-xs font-semibold">{searchLabel}
          <input ref={input} id="arena-plan-search" type="search" dir="auto" aria-describedby="arena-plan-search-hint" className={field}
            value={query} maxLength={100} onChange={event=>setQuery(event.target.value)} data-bodyquest-plan-search/>
        </label>
        <p id="arena-plan-search-hint" className="text-xs text-muted">{searchHint}</p>
        {query&&<button type="button" className="btn-ghost min-h-11 justify-self-start text-xs" onClick={()=>{setQuery("");input.current?.focus();}}>{clearLabel}</button>}
      </div>
      <label className="grid gap-1 text-xs font-semibold">{durationLabel}
        <select aria-label={durationLabel} aria-describedby="arena-plan-duration-hint" className={field}
          value={maxMinutes} onChange={event=>setMaxMinutes(event.target.value as PlanTime)} data-bodyquest-plan-duration>
          {timeOptions.map(time=><option key={time} value={time}>
            {time==="all"?allTimes:upTo.replace("{time}",arenaPlanDuration(Number(time)*60,language))}
          </option>)}
        </select>
      </label>
      <p className="text-xs text-muted" id="arena-plan-duration-hint">{timeHint}</p>
      <div className="grid gap-1">
        <label className="flex min-h-11 items-center gap-2 text-sm font-semibold">
          <input type="checkbox" className="size-5 shrink-0" checked={starterOnly} aria-describedby="arena-plan-starter-hint"
            onChange={event=>setStarterOnly(event.target.checked)} data-bodyquest-plan-starter/>
          {starterLabel}
        </label>
        <p id="arena-plan-starter-hint" className="text-xs text-muted">{starterHint}</p>
      </div>
      <div role="group" aria-label={group} className="flex flex-wrap gap-1.5">
        {ARENA_PLAN_SECTIONS.map((id,i)=>{
          const n=id==="home"||id==="gym"?filtered.routines.filter(item=>item.place===id).length:filtered[id].length;
          return <button type="button" key={id} aria-label={labels[i]} aria-pressed={section===id} onClick={()=>onSection(id)}
            className={`${section===id?"btn-primary":"btn-ghost"} min-h-11 px-2.5 text-sm`}>{labels[i]}{filteredView&&<span aria-hidden="true"> · {numbers.format(n)}</span>}</button>;
        })}
      </div>
      {strength ? <div dir="ltr" lang="de"><StrengthPlans {...props} searchMatches={filtered.routines} clearSearch={()=>{setQuery("");setMaxMinutes("all");setStarterOnly(false);}} place={section} key={section}/></div> :
        <ArenaGuidePlanPicker category={section as GuidePlanCategory} visiblePlans={filtered[section as GuidePlanCategory]} language={language} key={section}/>}
    </div>
  </details>;
}

function StrengthPlans({chosen,canAdd,onAdd,ownerId,place,searchMatches,clearSearch}:Props&{place:"home"|"gym";searchMatches:ArenaRoutine[];clearSearch:()=>void}) {
  const [picked,setPicked]=useState(arenaRoutines[0].id);
  const [goal,setGoal]=useState<RoutineGoal>("all");
  const [equipment,setEquipment]=useState<RoutineEquipment>("all");
  const [notice,setNotice]=useState("");
  const available=filterArenaRoutines({place,goal,equipment}).filter(item=>searchMatches.includes(item));
  const routine=available.find(item=>item.id===picked) ?? available[0];
  const items=routine ? routineExercises(routine,starterExercises) : [];
  const selected=new Set(chosen.map(item=>item.slug));
  const additions=items.filter(item=>!selected.has(item.slug));

  function reset(){
    clearSearch();setGoal("all");setEquipment("all");
    setPicked(arenaRoutines[0].id);setNotice("");
  }

  return <div className="grid gap-2.5" data-arena-strength-plans={place}>
      <p className="text-xs text-muted">Starte mit der Empfehlung und einem leichten Widerstand. Du kannst früher aufhören oder länger pausieren.</p>
        <label className="grid min-w-0 gap-1 text-xs font-semibold">Trainingsziel
          <select aria-label="Trainingsziel" className={field} value={goal} onChange={event=>{setGoal(event.target.value as RoutineGoal);setNotice("");}}>
            {Object.entries(routineGoals).map(([id,label])=><option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      <details className="rounded-lg border border-accent/20 p-2.5">
        <summary className="cursor-pointer text-sm font-medium">Geräte filtern</summary>
        <div className="mt-2">
          <label className="grid min-w-0 gap-1 text-xs font-semibold">Verwendetes Gerät
            <select aria-label="Verwendetes Gerät" className={field} value={equipment} onChange={event=>{setEquipment(event.target.value as RoutineEquipment);setNotice("");}}>
              {Object.entries(routineEquipment).map(([id,label])=><option key={id} value={id}>{label}</option>)}
            </select>
          </label>
        </div>
      </details>
      <p className="text-xs text-muted" role="status">{available.length} passende {available.length===1?"Vorlage":"Vorlagen"}</p>
      {!routine ? <button type="button" className="btn-ghost min-h-11 justify-self-start text-sm" onClick={reset}>Vorlagenfilter zurücksetzen</button> : <>
        <label className="grid gap-1 text-sm font-semibold">Vorlage wählen
          <select aria-label="Vorlage wählen" className={field} value={routine.id} onChange={event=>{setPicked(event.target.value);setNotice("");}}>
            {available.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <div className="rounded-lg border border-accent/20 bg-accent/5 p-2.5">
          <p className="text-xs font-semibold text-accent">Ca. {routine.minutes.join("–")} Min. · {routine.level}</p>
          <p className="mt-1 text-xs text-muted">Benötigt: {routine.gear}</p>
          <p className="mt-1 text-sm text-muted">{routine.description}</p>
        </div>
        <ol className="grid gap-1" aria-label="Übungen dieser Vorlage">
          {items.map(item=><li key={item.slug} className="flex items-start gap-1.5 rounded-lg border border-accent/20 px-2 py-1 text-xs text-muted">
            <span className="min-w-0 flex-1 break-words">{item.name}<span className="block text-xs text-accent">{item.sets} Sätze · {item.reps}</span></span>
            {selected.has(item.slug) && <span className="flex shrink-0 items-center gap-1"><Check size={12} aria-hidden="true"/> Ausgewählt</span>}
          </li>)}
        </ol>
        <button type="button" className="btn-primary min-h-11 px-2.5 text-sm" disabled={!canAdd || !additions.length}
          onClick={()=>{
            if (!canAdd || !additions.length) return;
            onAdd(additions);
            setNotice(additions.length===1?"Eine Übung hinzugefügt.":`${additions.length} Übungen hinzugefügt.`);
          }}>
          Vorlage zum Workout hinzufügen
        </button>
        {notice && <p role="status" className="text-sm text-accent">{notice}</p>}
        <p className="text-xs text-muted">{!canAdd ? "Vorlagen kannst du ansehen. Zum Workout hinzufügen erst mit dem vorhandenen Arena-Zugang." :
          !items.length ? "Diese Vorlage ist im aktuellen Katalog nicht verfügbar." :
          !additions.length ? "Alle Übungen dieser Vorlage sind bereits ausgewählt." :
          "Deine bisherigen Übungen bleiben ausgewählt. Die Vorlage startet oder speichert nichts automatisch."}</p>
      </>}
      {ownerId && <SavedArenaWorkouts key={ownerId} ownerId={ownerId} routine={routine} canAdd={canAdd} onAdd={onAdd} chosen={chosen}/>}
  </div>;
}
