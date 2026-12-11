"use client";

import { useImperativeHandle, useMemo, useRef, useState, type Ref } from "react";
import { Check, ListStart } from "lucide-react";
import { ARENA_PLAN_COPY, ARENA_PLAN_DURATION_COPY, ARENA_PLAN_SEARCH_COPY, ARENA_PLAN_SECTIONS, ARENA_PLAN_RESET_COPY, ARENA_STARTER_FILTER_COPY, ARENA_PLAN_VARIETY_COPY, arenaPlanDuration, arenaPlanNumber, type ArenaPlanSection } from "@/lib/arena-plan-locale";
import { homeDirection, type HomeLanguage } from "@/lib/home-locale";
import { ArenaGuidePlanPicker, type GuidePlanSession } from "@/components/ArenaGuidePlanPicker";
import {guidePlanGroups,guidePlanMinutes,type GuidePlanCategory} from "@/lib/arenaGuidePlans.mjs";
import {arenaGuide} from "@/lib/arenaGuide.mjs";
import {arenaExerciseName,arenaLocalNameTerms} from "@/lib/arenaExerciseName.mjs";
import {matchesArenaMuscle,type MuscleFilter} from "@/lib/arenaMuscles.mjs";
import {makeArenaPlanSearchIndex,searchArenaPlans,isArenaStarterPlan} from "@/lib/arenaPlanSearch.mjs";
import { SavedArenaWorkouts } from "@/components/SavedArenaWorkouts";
import { arenaWorkoutExercises as starterExercises } from "@/lib/arenaWorkoutExercises";
import type { Exercise } from "@/lib/arenaExercises";
import {
  arenaRoutines,filterArenaRoutines,routineEquipment,routineExercises,routineGoals,
  type ArenaRoutine,type RoutineEquipment,type RoutineGoal,
} from "@/lib/arenaRoutines.mjs";

const timeOptions = ["all","10","15","25","35"] as const;
type PlanTime=typeof timeOptions[number];
type StrengthPlace="home"|"gym"|"calisthenics";
const levels=["all","1","2","3","4","5"] as const;
type PlanDifficulty=typeof levels[number];
const muscleNames:readonly MuscleFilter[]=["all","chest","back","shoulders","arms","torso","legs","hips","neck"];
type StrengthPlanFilters={goal:RoutineGoal;equipment:RoutineEquipment};
const clearStrengthFilters:Record<StrengthPlace,StrengthPlanFilters>={
  home:{goal:"all",equipment:"all"},gym:{goal:"all",equipment:"all"},calisthenics:{goal:"all",equipment:"all"},
};
const field = "field min-h-11 w-full min-w-0 text-sm";
export type { ArenaPlanSection } from "@/lib/arena-plan-locale";
export type ArenaPlanSearchHandle = {findPlans:(query:string, focus:MuscleFilter)=>void};
type Props = {chosen:Exercise[];canAdd:boolean;onAdd:(exercises:Exercise[])=>void;ownerId:string|null;searchHandle?:Ref<ArenaPlanSearchHandle>};

const guideExerciseNames=new Map(arenaGuide.map(item=>[item.slug,item.name]));
const strengthIndexes=Object.fromEntries(["de","en","ru"].map(language=>[language,makeArenaPlanSearchIndex(arenaRoutines,item=>[
  item.label,item.level,item.gear,item.description,routineGoals[item.goal],
  ...routineExercises(item,starterExercises).flatMap(exercise=>[exercise.name,...arenaLocalNameTerms(exercise,language)]),
])]));
const guideIndexes={
  mobility:makeArenaPlanSearchIndex(guidePlanGroups.mobility,guideFields),
  cardio:makeArenaPlanSearchIndex(guidePlanGroups.cardio,guideFields),
  regeneration:makeArenaPlanSearchIndex(guidePlanGroups.regeneration,guideFields),
};
function guideFields(item:{label:string;level:string;gear:string;steps:{slug:string}[]}){
  return [item.label,item.level,item.gear,...item.steps.map(step=>guideExerciseNames.get(step.slug))];
}

export function ArenaRoutinePicker({section,onSection,language,searchHandle,...props}:Props&{section:ArenaPlanSection;onSection:(s:ArenaPlanSection)=>void;language:HomeLanguage}) {
  const [summary,intro,group,...labels]=ARENA_PLAN_COPY[language];
  const strength = section==="home"||section==="gym"||section==="calisthenics";
  const [guideSessions,setGuideSessions]=useState<Partial<Record<GuidePlanCategory,GuidePlanSession>>>({});
  const [query,setQuery]=useState("");
  const [maxMinutes,setMaxMinutes]=useState<PlanTime>("all");
  const [starterOnly,setStarterOnly]=useState(false);
  const [difficulty,setDifficulty]=useState<PlanDifficulty>("all");
  const [muscleGroup,setMuscleGroup]=useState<MuscleFilter>("all");
  const [strengthFilters,setStrengthFilters]=useState(clearStrengthFilters);
  const input=useRef<HTMLInputElement>(null);
  const panel=useRef<HTMLDetailsElement>(null);
  useImperativeHandle(searchHandle,()=>({
    findPlans(term,focus){
      const details=panel.current;
      if(!details)return;
      setQuery(term);
      setMuscleGroup(focus);
      details.open=true;
      // Retain a visible keyboard position without opening the mobile keyboard.
      details.querySelector("summary")?.focus({preventScroll:true});
      details.scrollIntoView({block:"start"});
    },
  }),[]);
  const [searchLabel,searchHint,clearLabel]=ARENA_PLAN_SEARCH_COPY[language];
  const numbers=arenaPlanNumber(language);
  const [durationLabel,allTimes,upTo,timeHint]=ARENA_PLAN_DURATION_COPY[language];
  const [starterLabel,starterHint]=ARENA_STARTER_FILTER_COPY[language];
  const [calisthenicsLabel,difficultyLabel,...varietyLabels]=ARENA_PLAN_VARIETY_COPY[language];
  const difficultyLabels=varietyLabels.slice(0,6);
  const muscleLabel=varietyLabels[6];
  const sectionName={home:labels[0],gym:labels[1],calisthenics:calisthenicsLabel,mobility:labels[2],cardio:labels[3],regeneration:labels[4]};
  const totals={home:filterArenaRoutines({place:"home"}).length,gym:filterArenaRoutines({place:"gym"}).length,calisthenics:filterArenaRoutines({place:"calisthenics"}).length,mobility:guidePlanGroups.mobility.length,cardio:guidePlanGroups.cardio.length,regeneration:guidePlanGroups.regeneration.length};
  const filteredView=!!query||maxMinutes!=="all"||starterOnly||difficulty!=="all"||muscleGroup!=="all"||
    Object.values(strengthFilters).some(({goal,equipment})=>goal!=="all"||equipment!=="all");
  function reset(){
    setQuery("");setMaxMinutes("all");setStarterOnly(false);setStrengthFilters(clearStrengthFilters);setDifficulty("all");setMuscleGroup("all");
    // Keep keyboard focus usable without summoning the mobile keyboard.
    input.current?.closest("details")?.querySelector("summary")?.focus({preventScroll:true});
  }
  const filtered=useMemo(()=>{
    const fits=(minutes:number)=>maxMinutes==="all"||minutes<=Number(maxMinutes);
    const fitsLevel=(item:{level:string})=>!starterOnly||isArenaStarterPlan(item);
    const matchesFocus=(slugs:readonly string[])=>muscleGroup==="all"||slugs.some(slug=>matchesArenaMuscle(slug,muscleGroup));
    const routines=searchArenaPlans(strengthIndexes[language==="en"||language==="ru"?language:"de"],query).filter(item=>fits(item.minutes[1])&&fitsLevel(item)&&(difficulty==="all"||String(item.difficulty)===difficulty)&&matchesFocus(item.slugs));
    const guides=(category:GuidePlanCategory)=>searchArenaPlans(guideIndexes[category],query).filter(item=>fits(guidePlanMinutes(item))&&fitsLevel(item)&&matchesFocus(item.steps.map(step=>step.slug)));
    const forPlace=(place:StrengthPlace)=>filterArenaRoutines({place,...strengthFilters[place]}).filter(item=>routines.includes(item));
    return {home:forPlace("home"),gym:forPlace("gym"),calisthenics:forPlace("calisthenics"),mobility:guides("mobility"),cardio:guides("cardio"),regeneration:guides("regeneration")};
  },[query,maxMinutes,starterOnly,strengthFilters,difficulty,muscleGroup,language]);
  return <details ref={panel} id="arena-workout-templates" lang={language} dir={homeDirection(language)} className="card scroll-m-4">
    <summary className="min-h-11 cursor-pointer py-2 font-semibold text-accent"><ListStart size={18} aria-hidden="true" className="me-2 inline"/> {summary}</summary>
    <div className="mt-2 grid gap-2.5">
      <p className="text-sm text-muted">{intro}</p>
      <div role="group" aria-label={group} className="flex flex-wrap gap-1.5">
        {ARENA_PLAN_SECTIONS.map(id=>{
          const n=filtered[id].length;
          return <button type="button" key={id} aria-label={sectionName[id]} aria-pressed={section===id} onClick={()=>onSection(id)}
            className={`${section===id?"btn-primary":"btn-ghost"} min-h-11 px-2.5 text-sm`}>{sectionName[id]}<span aria-hidden="true"> · {n===totals[id]?numbers.format(n):numbers.format(n)+"/"+numbers.format(totals[id])}</span></button>;
        })}
      </div>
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
            onChange={event=>{setStarterOnly(event.target.checked);if(event.target.checked)setDifficulty("all");}} data-bodyquest-plan-starter/>
          {starterLabel}
        </label>
        <p id="arena-plan-starter-hint" className="text-xs text-muted">{starterHint}</p>
      </div>
      <label className="grid gap-1 text-xs font-semibold">{muscleLabel}
        <select aria-label={muscleLabel} className={field} value={muscleGroup}
          onChange={event=>setMuscleGroup(event.target.value as MuscleFilter)} data-bodyquest-plan-muscle>
          {muscleNames.map((id,i)=><option key={id} value={id}>{varietyLabels[7+i]}</option>)}
        </select>
      </label>
      {strength&&<label className="grid gap-1 text-xs font-semibold">{difficultyLabel}
        <select aria-label={difficultyLabel} className={field} value={difficulty} data-bodyquest-plan-difficulty
          onChange={event=>{const value=event.target.value as PlanDifficulty;setDifficulty(value);if(value!=="all")setStarterOnly(false);}}>
          {levels.map((id,i)=><option key={id} value={id}>{difficultyLabels[i]}</option>)}
        </select>
      </label>}
      {filteredView&&<button type="button" className="btn-ghost min-h-11 justify-self-start text-sm"
        onClick={reset} data-bodyquest-plan-reset>{ARENA_PLAN_RESET_COPY[language]}</button>}
      {strength ? <div dir="ltr" lang="de"><StrengthPlans {...props} available={filtered[section]} filters={strengthFilters[section]}
        onFilters={next=>setStrengthFilters(old=>({...old,[section]:next}))} place={section} key={section} difficultyLabels={difficultyLabels} difficultyLabel={difficultyLabel} language={language} direction={homeDirection(language)}/></div> :
        <ArenaGuidePlanPicker category={section as GuidePlanCategory} visiblePlans={filtered[section as GuidePlanCategory]} language={language} key={section}
          session={guideSessions[section as GuidePlanCategory]}
          onSessionChange={session=>setGuideSessions(previous=>({...previous,[section]:session}))}/>}
    </div>
  </details>;
}

function StrengthPlans({chosen,canAdd,onAdd,ownerId,place,available,filters,onFilters,difficultyLabels,difficultyLabel,language,direction}:Props&{
  place:StrengthPlace;available:ArenaRoutine[];filters:StrengthPlanFilters;onFilters:(filters:StrengthPlanFilters)=>void;
  difficultyLabels:readonly string[];difficultyLabel:string;language:HomeLanguage;direction:"ltr"|"rtl";
}) {
  const [picked,setPicked]=useState(arenaRoutines[0].id);
  const {goal,equipment}=filters;
  const [notice,setNotice]=useState("");
  const routine=available.find(item=>item.id===picked) ?? available[0];
  const items=routine ? routineExercises(routine,starterExercises) : [];
  const selected=new Set(chosen.map(item=>item.slug));
  const additions=items.filter(item=>!selected.has(item.slug));

  return <div className="grid gap-2.5" data-arena-strength-plans={place}>
      <p className="text-xs text-muted">Starte mit der Empfehlung und einem leichten Widerstand. Du kannst früher aufhören oder länger pausieren.</p>
        <label className="grid min-w-0 gap-1 text-xs font-semibold">Trainingsziel
          <select aria-label="Trainingsziel" className={field} value={goal} onChange={event=>{onFilters({...filters,goal:event.target.value as RoutineGoal});setNotice("");}}>
            {Object.entries(routineGoals).map(([id,label])=><option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      <details className="rounded-lg border border-accent/20 p-2.5">
        <summary className="cursor-pointer text-sm font-medium">Geräte filtern</summary>
        <div className="mt-2">
          <label className="grid min-w-0 gap-1 text-xs font-semibold">Verwendetes Gerät
            <select aria-label="Verwendetes Gerät" className={field} value={equipment} onChange={event=>{onFilters({...filters,equipment:event.target.value as RoutineEquipment});setNotice("");}}>
              {Object.entries(routineEquipment).map(([id,label])=><option key={id} value={id}>{label}</option>)}
            </select>
          </label>
        </div>
      </details>
      <p className="text-xs text-muted" role="status">{available.length} passende {available.length===1?"Vorlage":"Vorlagen"}</p>
      {routine && <>
        <label className="grid gap-1 text-sm font-semibold">Vorlage wählen
          <select aria-label="Vorlage wählen" className={field} value={routine.id} onChange={event=>{setPicked(event.target.value);setNotice("");}}>
            {available.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <div className="rounded-lg border border-accent/20 bg-accent/5 p-2.5">
          <p className="text-xs font-semibold text-accent">Ca. {routine.minutes.join("–")} Min.</p>
          <p className="text-xs text-accent" lang={language} dir={direction}>{difficultyLabel}: {difficultyLabels[routine.difficulty]}</p>
          <p className="mt-1 text-xs text-muted">Benötigt: {routine.gear}</p>
          <p className="mt-1 text-sm text-muted">{routine.description}</p>
        </div>
        <ol className="grid gap-1" aria-label="Übungen dieser Vorlage">
          {items.map(item=><li key={item.slug} className="flex items-start gap-1.5 rounded-lg border border-accent/20 px-2 py-1 text-xs text-muted">
            <span className="min-w-0 flex-1 break-words">{arenaExerciseName(item,language)}<span className="block text-xs text-accent">{item.sets} Sätze · {item.reps}</span></span>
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
