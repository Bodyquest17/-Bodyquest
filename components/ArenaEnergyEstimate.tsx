"use client";
import {useState} from "react";
import {arenaEnergyRateLabel,arenaEnergyForecast,arenaTimedBlockKind,workoutBlockEnergy} from "@/lib/arena-energy.mjs";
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

export function ArenaExerciseForecast({exercise,age,weight}:{exercise:Exercise;age:number;weight:number}){
  const [seconds,setSeconds]=useState(60);
  const kind=arenaTimedBlockKind(exercise);
  const estimate=workoutBlockEnergy(kind,age,weight,seconds);
  if(estimate===null)return null;
  return <details className="rounded-lg border border-accent/20 p-2" data-bodyquest-exercise-energy-forecast>
    <summary className="min-h-11 cursor-pointer py-2 text-sm">Kalorien-Richtwert für diese Übung</summary>
    <label className="grid gap-1 text-xs">Geplante Zeit für {exercise.name}
      <select aria-label={`Geplante Zeit für ${exercise.name}`} className="field min-h-11 w-full min-w-0 text-sm" value={seconds}
        onChange={event=>setSeconds(Number(event.target.value))}>
        {[30,60,120,180,300].map(time=><option key={time} value={time}>{time<60?time+" Sek.":time/60+" Min."}</option>)}
      </select>
    </label>
    <p role="status" className="mt-1 text-xs text-accent">{estimate<.5?"Unter 1":"Ca. "+number(Math.round(estimate))} kcal zusätzlich bei dieser Zeit.</p>
    <p className="mt-1 text-xs text-muted">Richtwert: {arenaEnergyRateLabel(kind)}. Sätze sind keine Zeitmessung; Schritte werden hier nicht geschätzt. <a href={workoutEstimateSource} target="_blank" rel="noreferrer" className="underline">MET-Quelle</a></p>
  </details>;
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
    <p className="mt-1 text-xs text-muted">Richtwert: {arenaEnergyRateLabel(kind)}. Kein Messwert; Schritte sind nicht Teil dieser Rechnung. Wird nicht zusätzlich zum Workout ins Tagesziel geschrieben.</p>
  </details>;
}
