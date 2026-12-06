"use client";
import {arenaEnergyForecast,arenaTimedBlockKind,workoutBlockEnergy} from "@/lib/arena-energy.mjs";
import {canEstimateWorkout,workoutEstimateSource} from "@/lib/workout-activity.mjs";
import type {Exercise} from "@/lib/arenaExercises";

const number=(n:number)=>n.toLocaleString("de-DE");
export function ArenaEnergyForecast({plan,age,weight}:{plan:unknown;age:number;weight:number}){
  const estimate=arenaEnergyForecast(plan,age,weight);
  if(!estimate)return null;
  return <p className="mt-2 text-xs text-muted" lang="de" dir="ltr" data-bodyquest-plan-energy-forecast>
    <strong className="text-accent">Vorlage: ca. {number(estimate.low)}{estimate.low!==estimate.high?`–${number(estimate.high)}`:""} kcal zusätzlich</strong>
    {" · "+estimate.label+". Richtwert, keine Messung. "}<a href={workoutEstimateSource} target="_blank" rel="noreferrer" className="underline">MET-Quelle</a>
  </p>;
}

export function ArenaEnergyBlock({exercise,age,weight,seconds,onSeconds}:{exercise:Exercise;age:number;weight:number;seconds:number;onSeconds:(n:number)=>void}){
  const kind=arenaTimedBlockKind(exercise);
  if(!kind||!canEstimateWorkout(age,weight))return null;
  const estimate=workoutBlockEnergy(kind,age,weight,seconds);
  return <details className="mt-2 rounded-lg border border-accent/20 p-2" data-bodyquest-exercise-energy>
    <summary className="min-h-11 cursor-pointer py-2 text-sm">Kalorien dieser Übung schätzen</summary>
    <p className="text-xs text-muted">Nutze die tatsächliche Zeit für diesen Übungsblock mit den üblichen Satzpausen. Aus Sätzen, Wiederholungen oder Gewicht allein wird kein Verbrauch berechnet.</p>
    <label className="mt-2 grid gap-1 text-xs">Tatsächliche Zeit für {exercise.name} (Sek.)
      <input className="field min-h-11 w-full" type="number" inputMode="numeric" min={1} max={14400} step={1}
        value={seconds||""} onChange={event=>{
          const value=Number(event.target.value);
          if(!event.target.value){onSeconds(0);return;}
          if(Number.isInteger(value)&&value>=1&&value<=14400)onSeconds(value);
        }} />
    </label>
    {estimate!==null&&<p role="status" className="mt-1 text-sm text-accent">Grob geschätzt: {estimate<.5?"unter 1":"ca. "+number(Math.round(estimate))} kcal zusätzlich.</p>}
    <p className="mt-1 text-xs text-muted">Gruppenrichtwert, kein Messwert. Wird nicht zusätzlich zum Workout ins Tagesziel geschrieben.</p>
  </details>;
}
