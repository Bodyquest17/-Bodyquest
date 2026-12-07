"use client";

import { useEffect, useRef } from "react";
import {ArenaEnergyForecast} from "@/components/ArenaEnergyEstimate";
import {ArenaGuideStepTimer} from "@/components/ArenaGuideStepTimer";
import { ArenaExerciseDetails } from "@/components/ExerciseAnatomy";
import { ArenaExerciseTechnique } from "@/components/ArenaExerciseTechnique";
import { ARENA_PLAN_COPY, arenaPlanDuration, arenaPlanNumber } from "@/lib/arena-plan-locale";
import { localizeBodyQuestText } from "@/lib/bodyquest-locale-format";
import type { HomeLanguage } from "@/lib/home-locale";
import { arenaGuide } from "@/lib/arenaGuide.mjs";
import { cardioPhases, guidePlanGroups, guidePlanMinutes, type GuidePlan, type GuidePlanCategory } from "@/lib/arenaGuidePlans.mjs";

const index = new Map(arenaGuide.map(exercise => [exercise.slug, exercise]));

export type GuidePlanSession={picked:string;running:GuidePlan|null;step:number|null};

export function ArenaGuidePlanPicker({category,language,visiblePlans,age,weight,session,onSessionChange}: {category:GuidePlanCategory;language:HomeLanguage;visiblePlans:GuidePlan[];age:number;weight:number;session?:GuidePlanSession;onSessionChange:(next:GuidePlanSession)=>void}) {
  const [,,,,,,,,choose,list,start,done,back,stepText,previous,next,finish,unavailable,count,practice,completeNote,timingNote]=ARENA_PLAN_COPY[language];
  const duration=(seconds:number)=>arenaPlanDuration(seconds,language);
  const numbers=arenaPlanNumber(language);
  const template=(text:string,values:Record<string,string|number>)=>localizeBodyQuestText(language,text,
    Object.fromEntries(Object.entries(values).map(([key,value])=>[key,typeof value==="number"?numbers.format(value):value])));
  const plans=visiblePlans;
  const {picked,running,step}=session??{picked:guidePlanGroups[category][0].id,running:null,step:null};
  const heading = useRef<HTMLHeadingElement>(null);
  const selector = useRef<HTMLSelectElement>(null);
  const focusFrame=useRef<number|null>(null);
  useEffect(()=>()=>{if(focusFrame.current!==null)cancelAnimationFrame(focusFrame.current);},[]);
  const selected = running ?? plans.find(plan=>plan.id===picked) ?? plans[0];
  const entries = (selected?.steps??[]).map(entry=>({ ...entry, exercise:index.get(entry.slug) }));
  if (entries.some(entry=>!entry.exercise)) return <p role="status">{unavailable}</p>;
  const active = step === null ? null : entries[step];
  const complete = step === entries.length;
  const phase = (i: number) => category==="cardio"
    ? cardioPhases[i===0?0:i===entries.length-1?2:1] : null;
  function go(next:number|null) {
    if(next!==null&&!selected)return;
    onSessionChange({picked:selected?.id??picked,running:next===null?null:running??selected??null,step:next});
    if(focusFrame.current!==null)cancelAnimationFrame(focusFrame.current);
    focusFrame.current=requestAnimationFrame(() => {
      focusFrame.current=null;
      (next===null ? selector.current??document.getElementById("arena-plan-search") : heading.current)?.focus();
    });
  }
  if(!selected)return <p role="status" data-arena-guide-plans={category}>{template(count,{count:0})}</p>;
  return <div className="grid gap-2.5" data-arena-guide-plans={category} data-bodyquest-guide-session={step===null?"selection":"active"}>
    {step===null&&<p className="text-xs text-muted" role="status">{template(count,{count:plans.length})}</p>}
    {step===null&&<label className="grid min-w-0 gap-1 text-sm font-semibold">{choose}
      <select ref={selector} aria-label={choose} className="field min-h-11 w-full min-w-0 text-sm" disabled={step!==null}
        value={selected.id} onChange={event=>onSessionChange({picked:event.target.value,running:null,step:null})}>
        {plans.map(plan=><option key={plan.id} value={plan.id} lang="de" dir="auto">{plan.label}</option>)}
      </select>
    </label>}
    {step===null ? <>
      <div className="rounded-lg border border-accent/20 bg-accent/5 p-2.5" lang="de" dir="ltr">
        <p className="font-semibold">{selected.label}</p>
        <p className="text-xs text-accent">Ca. {guidePlanMinutes(selected)} Min. Bewegung · {selected.level}</p>
        <p className="mt-1 text-xs text-muted">Benötigt: {selected.gear}</p>
        <ArenaEnergyForecast plan={selected} age={age} weight={weight}/>
      </div>
      <ol className="grid list-decimal gap-1 ps-6 text-sm" aria-label={list}>
        {entries.map(({exercise,seconds},i)=><li className="break-words" key={i}>
          <bdi lang="de">{exercise!.name}</bdi> · {duration(seconds)}{phase(i)&&<> · <bdi lang="de">{phase(i)}</bdi></>}
        </li>)}
      </ol>
      <button type="button" className="btn-primary min-h-11 w-full text-sm" onClick={()=>go(0)}>{start}</button>
      <p className="text-xs text-muted">{timingNote}</p>
    </> : complete ? <div className="grid gap-2 rounded-xl border border-accent/25 p-3">
      <h3 ref={heading} tabIndex={-1} className="text-lg font-semibold">{done}</h3>
      <p className="text-sm text-muted">{completeNote}</p>
      <button type="button" className="btn-primary min-h-11 w-full text-sm" onClick={()=>go(null)}>{back}</button>
    </div> : active && <div className="grid gap-2 rounded-xl border border-accent/25 p-3">
      <p className="text-xs font-semibold text-accent">{template(stepText,{step:step+1,total:entries.length,time:duration(active.seconds)})}</p>
      <h3 ref={heading} tabIndex={-1} className="scroll-m-4 break-words text-lg font-semibold" lang="de" dir="auto">{active.exercise!.name}</h3>
      {phase(step)&&<p className="text-sm font-semibold" lang="de" dir="auto">{phase(step)}</p>}
      <p className="text-xs text-muted">{practice}</p>
      <ArenaGuideStepTimer key={selected.id+":"+step} language={language} seconds={active.seconds}/>
      <div lang="de" dir="ltr"><ArenaExerciseDetails key={step} initiallyOpen slug={active.slug} label="Ausführung & Hinweise" className="text-sm" summaryClassName="cursor-pointer text-accent">
        <ArenaExerciseTechnique slug={active.slug} instructions={active.exercise!.instructions} cue={active.exercise!.cue}/>
      </ArenaExerciseDetails></div>
      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" className="btn-ghost min-h-11 text-sm" disabled={!step} onClick={()=>go(step-1)}>{previous}</button>
        <button type="button" className="btn-primary min-h-11 text-sm" onClick={()=>go(step+1)}>{step===entries.length-1?finish:next}</button>
      </div>
      <button type="button" className="btn-ghost min-h-11 text-sm" onClick={()=>go(null)}>{back}</button>
    </div>}
  </div>;
}
