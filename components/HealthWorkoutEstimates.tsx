"use client";
import {useEffect,useState} from "react";
import {parseStepCount} from "@/lib/healthSteps.mjs";
import {canEstimateWorkout,estimateWorkout,maxWorkoutEntries,readWorkoutActivity,workoutEstimates,workoutEstimateSource,workoutStorageKey,type WorkoutActivity,type WorkoutKind} from "@/lib/workout-activity.mjs";
const fmt=(n:number)=>n.toLocaleString("de-DE");
const blank:WorkoutActivity={items:[],reflow:false};
const field="field min-h-11 w-full min-w-0 text-sm";

export function useWorkoutActivity(owner:string,day:string){
  const key=workoutStorageKey(owner,day);
  const [snapshot,setSnapshot]=useState<{key:string;value:WorkoutActivity;ready:boolean}|null>(null);
  function read(){
    return readWorkoutActivity(JSON.parse(localStorage.getItem(key!)??"null"));
  }
  useEffect(()=>{
    if(!key)return;
    const sync=()=>{try{setSnapshot({key,value:read(),ready:true});}catch{setSnapshot({key,value:blank,ready:false});}};
    sync();
    const listen=(event:StorageEvent)=>{if(event.key===key||event.key===null)sync();};
    window.addEventListener("storage",listen);
    return()=>window.removeEventListener("storage",listen);
  },[key]);
  const current=snapshot?.key===key?snapshot:null;
  function change(update:(now:WorkoutActivity)=>WorkoutActivity|null){
    if(!key||!current?.ready)return false;
    try{
      const next=update(read());
      if(!next)return false;
      const clean=readWorkoutActivity(next);
      if(clean.items.length!==next.items.length)return false;
      localStorage.setItem(key,JSON.stringify(clean));
      setSnapshot({key,value:clean,ready:true});
      return true;
    }catch{return false;}
  }
  return {value:current?.value??blank,ready:current?.ready===true,change};
}

export function HealthWorkoutEstimates({diary,age,weight,base,manual,steps,open}:{diary:ReturnType<typeof useWorkoutActivity>;
  age:number;weight:number;base:number;manual:boolean;steps:number;open?:boolean}){
  const [kind,setKind]=useState<WorkoutKind|"">("");
  const [duration,setDuration]=useState("");
  const [overlapInput,setOverlap]=useState("");
  const [unknown,setUnknown]=useState(false);
  const [status,setStatus]=useState("");
  const minutes=/^\d{1,3}$/.test(duration.trim())?Number(duration):NaN;
  const kcal=estimateWorkout(kind,age,weight,minutes);
  const overlap=unknown?null:parseStepCount(overlapInput);
  const eligible=canEstimateWorkout(age,weight);
  const withinRange=diary.value.items.reduce((sum,item)=>sum+item.kcal,0)+(kcal??0)<=2000;
  const canAdd=diary.ready&&base>0&&eligible&&kcal!==null&&kcal>0&&(unknown||overlap!==null)&&
    diary.value.items.length<maxWorkoutEntries&&withinRange;
  const currentOverlap=diary.value.items.reduce((sum,item)=>sum+(item.overlap??0),0);
  return <details id="health-workout-calories" open={open||undefined}
    className="scroll-m-4 rounded-xl border border-accent/20 p-3" data-bodyquest-workout-estimates>
    <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Workout-Kalorien schätzen{diary.value.items.length>0?` · ${diary.value.items.length}`:""}</summary>
    <div className="grid gap-2 text-sm">
      <p className="text-xs text-muted">Grobe Schätzung zusätzlich zum Ruheverbrauch, keine Messung. Rechne nur Training an, das nicht schon im Basisziel oder in einem anderen Eintrag steckt. Gespeichert nur für diesen Tag und dieses Konto in diesem Browser.</p>
      <a className="w-fit text-xs text-accent underline" href={workoutEstimateSource} target="_blank" rel="noreferrer">Quelle: 2024 Adult Compendium (MET-Werte)</a>
      {manual&&<p className="text-xs text-accent">Dein manuelles Tagesziel hat Vorrang. Entferne es, damit Workout und Schritte zum Basisziel dazugerechnet werden.</p>}
      {base<=0&&<p className="text-xs text-muted">Lege zuerst ein Basisziel im Kaloriencoach fest.</p>}
      {!eligible&&<p className="text-xs text-muted">Die Schätzung ist hier nur für 19 bis 59 Jahre mit gültigem Profilgewicht (30–300 kg) verfügbar.</p>}
      {eligible&&<form className="grid gap-2" onSubmit={event=>{
        event.preventDefault();
        if(!canAdd||!kind||kcal===null)return;
        const id=crypto.randomUUID();
        const ok=diary.change(now=>now.items.length<maxWorkoutEntries?{...now,items:[...now.items,{id,kind,minutes,kcal,overlap}]}:null);
        setStatus(ok?"Workout für diesen Tag eingetragen.":"Workout konnte nicht gespeichert werden.");
        if(ok){setKind("");setDuration("");setOverlap("");setUnknown(false);}
      }}>
        <label className="grid gap-1 text-xs">Workout-Art
          <select aria-label="Workout-Art" className={field} value={kind} onChange={event=>setKind(event.target.value as WorkoutKind|"")}>
            <option value="">Bitte auswählen</option>
            {Object.entries(workoutEstimates).map(([id,item])=><option key={id} value={id}>{item.label}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-xs">Trainierte Minuten
          <input className={field} inputMode="numeric" maxLength={3} value={duration} onChange={event=>setDuration(event.target.value)} />
        </label>
        <p className="text-xs text-muted">Gib deine tatsächliche Trainingszeit ein (1–240 Minuten). Aus Sätzen oder XP wird keine Dauer geraten.</p>
        <label className="grid gap-1 text-xs">Workout-Schritte im Tageswert
          <input className={field} inputMode="numeric" maxLength={14} disabled={unknown} placeholder="0, wenn keine enthalten sind"
            value={overlapInput} onChange={event=>setOverlap(event.target.value)} />
        </label>
        <label className="flex min-h-11 items-center gap-2 text-xs">
          <input type="checkbox" checked={unknown} onChange={event=>setUnknown(event.target.checked)} />
          Workout-Schritte unbekannt: Schrittbonus für heute aussetzen
        </label>
        <p className="text-xs text-muted">Bekannte Workout-Schritte werden vom Schrittwert abgezogen, bevor sein Bonus berechnet wird. Deine eingetragene Schrittzahl bleibt unverändert.</p>
        {!unknown&&overlap!==null&&overlap+currentOverlap>steps&&<p className="text-xs text-muted">Die Workout-Schritte sind höher als der bisher erfasste Tageswert. Bis zur Korrektur kann daraus kein Schrittbonus entstehen.</p>}
        {kcal!==null&&kcal>0&&<p className="text-accent" role="status">Für dieses Workout: ca. {fmt(kcal)} kcal zusätzlich.</p>}
        {(!withinRange||diary.value.items.length>=maxWorkoutEntries)&&<p className="text-xs text-muted">Pro Tag sind bis zu acht Workout-Einträge und zusammen höchstens 2.000 geschätzte Workout-kcal möglich.</p>}
        <button type="submit" className="btn-primary min-h-11 text-sm" disabled={!canAdd}>Workout für diesen Tag eintragen</button>
      </form>}
      {!!diary.value.items.length&&<>
        <ul className="grid gap-2 rounded-lg bg-white/5 p-2" aria-label="Workouts am gewählten Tag">
          {diary.value.items.map(item=><li key={item.id} className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <span className="min-w-0 break-words text-xs">{workoutEstimates[item.kind].label} · {item.minutes} Min. · ca. {fmt(item.kcal)} kcal<br/>
              {item.overlap===null?"Workout-Schritte unbekannt":fmt(item.overlap)+" Workout-Schritte im Tageswert"}</span>
            <button type="button" className="btn-ghost min-h-11 text-xs" aria-label={workoutEstimates[item.kind].label+" entfernen"}
              onClick={()=>setStatus(diary.change(now=>({...now,items:now.items.filter(row=>row.id!==item.id)}))?"Workout entfernt.":"Workout konnte nicht entfernt werden.")}>Entfernen</button>
          </li>)}
        </ul>
        <label className="flex min-h-11 items-center gap-2 text-xs">
          <input type="checkbox" checked={diary.value.reflow} disabled={!diary.ready} onChange={event=>{
            const reflow=event.target.checked;
            if(!diary.change(now=>({...now,reflow})))setStatus("Makro-Einstellung konnte nicht gespeichert werden.");
          }} /> Prozent-Makros bei Workout-Anrechnung ans Tagesziel anpassen
        </label>
      </>}
      {status&&<p role="status" className="text-xs text-muted">{status}</p>}
    </div>
  </details>;
}
