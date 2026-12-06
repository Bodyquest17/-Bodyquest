"use client";

import { useRef, useState } from "react";
import { ArenaExerciseDetails } from "@/components/ExerciseAnatomy";
import { ArenaExerciseTechnique } from "@/components/ArenaExerciseTechnique";
import { arenaGuide } from "@/lib/arenaGuide.mjs";
import { cardioPhases, guidePlanGroups, guidePlanMinutes, type GuidePlanCategory } from "@/lib/arenaGuidePlans.mjs";

const index = new Map(arenaGuide.map(exercise => [exercise.slug, exercise]));

function duration(seconds: number) {
  if (seconds < 60) return `${seconds} Sek.`;
  const min = Math.floor(seconds/60), rest = seconds%60;
  return rest ? `${min} Min. ${rest} Sek.` : `${min} Min.`;
}

export function ArenaGuidePlanPicker({category}: {category: GuidePlanCategory}) {
  const plans = guidePlanGroups[category];
  const [picked,setPicked] = useState(plans[0].id);
  const [step,setStep] = useState<number|null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const selector = useRef<HTMLSelectElement>(null);
  const selected = plans.find(plan=>plan.id===picked) ?? plans[0];
  const entries = selected.steps.map(entry=>({ ...entry, exercise:index.get(entry.slug) }));
  if (entries.some(entry=>!entry.exercise)) return <p role="status">Dieser Plan ist gerade nicht verfügbar.</p>;
  const active = step === null ? null : entries[step];
  const complete = step === entries.length;
  const phase = (i: number) => category==="cardio"
    ? cardioPhases[i===0?0:i===entries.length-1?2:1] : null;
  function go(next:number|null) {
    setStep(next);
    requestAnimationFrame(() => (next===null ? selector.current : heading.current)?.focus());
  }
  return <div className="grid gap-2.5" data-arena-guide-plans={category}>
    <p className="text-xs text-muted">{plans.length} fertige Pläne · Du bestimmst das Tempo.</p>
    <label className="grid min-w-0 gap-1 text-sm font-semibold">Vorlage wählen
      <select ref={selector} aria-label="Vorlage wählen" className="field min-h-11 w-full min-w-0 text-sm" disabled={step!==null}
        value={selected.id} onChange={event=>setPicked(event.target.value)}>
        {plans.map(plan=><option key={plan.id} value={plan.id}>{plan.label}</option>)}
      </select>
    </label>
    {step===null ? <>
      <div className="rounded-lg border border-accent/20 bg-accent/5 p-2.5">
        <p className="font-semibold">{selected.label}</p>
        <p className="text-xs text-accent">Ca. {guidePlanMinutes(selected)} Min. Bewegung · {selected.level}</p>
        <p className="mt-1 text-xs text-muted">Benötigt: {selected.gear}</p>
      </div>
      <ol className="grid list-decimal gap-1 pl-6 text-sm" aria-label="Übungen dieser Vorlage">
        {entries.map(({exercise,seconds},i)=><li className="break-words" key={i}>
          {exercise!.name} · {duration(seconds)}{phase(i) ? ` · ${phase(i)}` : ""}
        </li>)}
      </ol>
      <button type="button" className="btn-primary min-h-11 w-full text-sm" onClick={()=>go(0)}>Plan starten</button>
      <p className="text-xs text-muted">Die Zeiten sind Vorschläge. Der Plan speichert nichts und vergibt keine XP.</p>
    </> : complete ? <div className="grid gap-2 rounded-xl border border-accent/25 p-3">
      <h3 ref={heading} tabIndex={-1} className="text-lg font-semibold">Plan beendet</h3>
      <p className="text-sm text-muted">Kein Trainingseintrag und keine XP. Dein eigener Workout-Entwurf bleibt unverändert.</p>
      <button type="button" className="btn-primary min-h-11 w-full text-sm" onClick={()=>go(null)}>Zur Planauswahl</button>
    </div> : active && <div className="grid gap-2 rounded-xl border border-accent/25 p-3">
      <p className="text-xs font-semibold text-accent">Schritt {step+1} von {entries.length} · {duration(active.seconds)} als Richtwert</p>
      <h3 ref={heading} tabIndex={-1} className="scroll-m-4 break-words text-lg font-semibold">{active.exercise!.name}</h3>
      {phase(step)&&<p className="text-sm font-semibold">{phase(step)}</p>}
      <p className="text-xs text-muted">Arbeite kontrolliert und nur so weit, wie es angenehm bleibt. Pausen sind jederzeit möglich.</p>
      <ArenaExerciseDetails key={step} initiallyOpen slug={active.slug} label="Ausführung & Hinweise" className="text-sm" summaryClassName="cursor-pointer text-accent">
        <ArenaExerciseTechnique slug={active.slug} instructions={active.exercise!.instructions} cue={active.exercise!.cue}/>
      </ArenaExerciseDetails>
      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" className="btn-ghost min-h-11 text-sm" disabled={!step} onClick={()=>go(step-1)}>Vorherige Übung</button>
        <button type="button" className="btn-primary min-h-11 text-sm" onClick={()=>go(step+1)}>{step===entries.length-1?"Plan beenden":"Nächste Übung"}</button>
      </div>
      <button type="button" className="btn-ghost min-h-11 text-sm" onClick={()=>go(null)}>Zur Planauswahl</button>
    </div>}
  </div>;
}
