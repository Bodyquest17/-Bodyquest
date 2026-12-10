"use client";

import {useEffect,useState} from "react";
import {ArrowDown,ArrowUp,Copy,Trash2} from "lucide-react";
import { arenaWorkoutExercises as starterExercises } from "@/lib/arenaWorkoutExercises";
import type { Exercise } from "@/lib/arenaExercises";
import {routineExercises,type ArenaRoutine} from "@/lib/arenaRoutines.mjs";
import {
  readWorkoutCopies,resolveWorkoutCopy,savedArenaWorkoutsKey,validateWorkoutCopy,
  workoutCopyLimit,workoutExerciseLimit,type WorkoutCopy,type WorkoutCopyExercise,
} from "@/lib/savedArenaWorkouts.mjs";

const fields="field min-h-11 w-full min-w-0 text-sm";
const exerciseIndex=new Map(starterExercises.map(exercise=>[exercise.slug,exercise]));

export function SavedArenaWorkouts({ownerId,routine,canAdd,onAdd,chosen}:{
  ownerId:string;routine?:ArenaRoutine;canAdd:boolean;onAdd:(exercises:Exercise[])=>void;chosen:Exercise[];
}) {
  const key=savedArenaWorkoutsKey(ownerId);
  const [copies,setCopies]=useState<WorkoutCopy[]|null>(null);
  const [checked,setChecked]=useState(false);
  const [draft,setDraft]=useState<WorkoutCopy|null>(null);
  const [editing,setEditing]=useState(false);
  const [toAdd,setToAdd]=useState("");
  const [confirmDelete,setConfirmDelete]=useState<string|null>(null);
  const [notice,setNotice]=useState("");
  useEffect(()=>{
    if(!key)return;
    try{setCopies(readWorkoutCopies(localStorage.getItem(key),starterExercises));}
    catch{setCopies(null);}
    setChecked(true);
    function onStorage(event:StorageEvent){
      if(event.key===key||event.key===null) setCopies(readWorkoutCopies(event.newValue,starterExercises));
    }
    window.addEventListener("storage",onStorage);
    return ()=>window.removeEventListener("storage",onStorage);
  },[key]);

  if(!key||!checked)return null;
  const available=routine?routineExercises(routine,starterExercises):[];
  const eligible=draft?starterExercises.filter(exercise=>exercise.category===(draft.place==="gym"?"gym":"bodyweight")&&
    !draft.exercises.some(row=>row.slug===exercise.slug)):[];
  const shortName=(slug:string)=>exerciseIndex.get(slug)?.name??"Übung";
  const selected=new Set(chosen.map(item=>item.slug));

  function begin(next:WorkoutCopy,isEdit:boolean){
    setDraft(next);setEditing(isEdit);setToAdd("");setConfirmDelete(null);setNotice("");
  }
  function beginCopy(){
    if(!routine||!available.length||!copies||copies.length>=workoutCopyLimit) return;
    begin({
      id:crypto.randomUUID(),
      name:routine.label,
      place:routine.place,
      exercises:available.map(({slug,sets,reps})=>({slug,sets,reps})),
    },false);
  }
  function patch(index:number,change:Partial<WorkoutCopyExercise>){
    setDraft(current=>current?{...current,exercises:current.exercises.map((row,i)=>i===index?{...row,...change}:row)}:null);
  }
  function move(index:number,delta:number){
    setDraft(current=>{
      if(!current||index+delta<0||index+delta>=current.exercises.length)return current;
      const exercises=[...current.exercises];
      [exercises[index],exercises[index+delta]]=[exercises[index+delta],exercises[index]];
      return {...current,exercises};
    });
  }
  function addExercise(){
    setDraft(current=>{
      const exercise=eligible.find(item=>item.slug===toAdd);
      if(!current||!exercise||current.exercises.length>=workoutExerciseLimit||current.exercises.some(row=>row.slug===exercise.slug))return current;
      const {slug,sets,reps}=exercise;
      return {...current,exercises:[...current.exercises,{slug,sets,reps}]};
    });
    setToAdd("");
  }
  function store(change:(list:WorkoutCopy[])=>WorkoutCopy[]|null, success:string){
    if(!key)return false;
    try{
      const latest=readWorkoutCopies(localStorage.getItem(key),starterExercises);
      const next=change(latest);
      if(!next){setCopies(latest);setNotice("Die Liste wurde geändert. Prüfe deine gespeicherten Kopien und versuche es erneut.");return false;}
      localStorage.setItem(key,JSON.stringify(next));setCopies(next);setNotice(success);return true;
    }catch{setNotice("Dieser Browser konnte die Änderung nicht speichern.");return false;}
  }

  return <section className="mt-2 grid gap-2 rounded-xl border border-accent/20 p-3" aria-labelledby="saved-workouts-title">
    <h3 id="saved-workouts-title" className="font-semibold">Meine Workout-Kopien</h3>
    <p className="text-xs text-muted">Nur für dein Konto in diesem Browser gespeichert. Keine Synchronisierung mit anderen Geräten.</p>
    {!copies&&<p className="text-xs text-muted">Der Browser-Speicher ist nicht verfügbar.</p>}
    {copies&& !copies.length && <p className="text-xs text-muted">Du hast noch keine eigene Kopie gespeichert.</p>}
    {copies?.length===workoutCopyLimit&&<p className="text-xs text-muted">Du kannst bis zu {workoutCopyLimit} Kopien speichern.</p>}
    {Boolean(copies&&copies.length<workoutCopyLimit)&&available.length>0&&<button type="button" className="btn-ghost min-h-11 justify-self-start px-2.5 text-sm" disabled={Boolean(draft)} onClick={beginCopy}>
      <Copy size={15} aria-hidden="true"/> Vorlage als Kopie speichern
    </button>}
    {draft&&<form className="grid gap-2 rounded-lg border border-accent/20 p-2.5" aria-label="Workout-Kopie bearbeiten"
      onSubmit={event=>{
        event.preventDefault();
        const value=validateWorkoutCopy(draft,starterExercises);
        if(!value){setNotice("Prüfe den Namen sowie Sätze und Wiederholungen oder Sekunden.");return;}
        const stored=store(list=>{
          if(editing)return list.some(item=>item.id===value.id)?list.map(item=>item.id===value.id?value:item):null;
          return list.length<workoutCopyLimit?[...list,value]:null;
        },"Workout-Kopie in diesem Browser gespeichert.");
        if(stored){setDraft(null);setToAdd("");}
      }}>
      <label className="grid gap-1 text-xs text-muted">Name der Kopie
        <input aria-label="Name der Kopie" required maxLength={60} className={fields} value={draft.name}
          onChange={event=>setDraft({...draft,name:event.target.value})} />
      </label>
      <ol className="grid gap-2" aria-label="Übungen der Kopie">
        {draft.exercises.map((row,index)=>{
          const name=shortName(row.slug);
          const timed=/sekunden/i.test(exerciseIndex.get(row.slug)?.reps??"");
          return <li key={row.slug} className="grid min-w-0 gap-1 rounded-lg bg-white/5 p-2">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <strong className="min-w-0 break-words text-sm">{name}</strong>
              <div className="flex gap-0.5">
                <button type="button" aria-label={name+" nach oben"} disabled={index===0}
                  className="btn-ghost min-h-11 min-w-11 p-1" onClick={()=>move(index,-1)}><ArrowUp size={15}/></button>
                <button type="button" aria-label={name+" nach unten"} disabled={index===draft.exercises.length-1}
                  className="btn-ghost min-h-11 min-w-11 p-1" onClick={()=>move(index,1)}><ArrowDown size={15}/></button>
                <button type="button" aria-label={name+" aus der Kopie entfernen"} disabled={draft.exercises.length===1}
                  className="btn-ghost min-h-11 min-w-11 p-1" onClick={()=>setDraft({...draft,exercises:draft.exercises.filter(item=>item.slug!==row.slug)})}>
                  <Trash2 size={15}/>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="grid gap-1 text-xs text-muted">Sätze (1–8)
                <input type="number" aria-label={`Sätze: ${name}`} min={1} max={8} required className={fields}
                  value={row.sets||""} onChange={event=>patch(index,{sets:Number(event.target.value)})} />
              </label>
              <label className="grid gap-1 text-xs text-muted">{timed?"Ziel, z. B. 20 s":"Wiederholungen, z. B. 8–12"}
                <input aria-label={`${timed?"Sekunden":"Wiederholungen"}: ${name}`} required maxLength={22} className={fields}
                  value={row.reps} onChange={event=>patch(index,{reps:event.target.value})} />
              </label>
            </div>
          </li>;
        })}
      </ol>
      {eligible.length>0 && draft.exercises.length<workoutExerciseLimit&&<div className="grid gap-1">
        <label className="text-xs text-muted" htmlFor="saved-workout-add-exercise">Weitere Übung aus der Arena</label>
        <div className="flex flex-wrap gap-1">
          <select id="saved-workout-add-exercise" className={fields+" flex-1"} value={toAdd} onChange={event=>setToAdd(event.target.value)}>
            <option value="">Übung auswählen</option>
            {eligible.map(({slug,name})=><option key={slug} value={slug}>{name}</option>)}
          </select>
          <button type="button" className="btn-ghost min-h-11 px-2 text-sm" disabled={!toAdd} onClick={addExercise}>Ergänzen</button>
        </div>
      </div>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn-primary min-h-11 px-2.5 text-sm">Kopie speichern</button>
        <button type="button" className="btn-ghost min-h-11 px-2.5 text-sm" onClick={()=>{setDraft(null);setNotice("");}}>Abbrechen</button>
      </div>
    </form>}
    {copies&&copies.length>0&&<ul className="grid gap-2" aria-label="Gespeicherte Workout-Kopien">
      {copies.map(copy=><li key={copy.id} className="grid gap-1 rounded-lg border border-accent/20 p-2">
        <strong className="min-w-0 break-words text-sm">{copy.name}</strong>
        <p className="text-xs text-muted">{copy.place==="home"?"Zuhause":copy.place==="gym"?"Gym":"Calisthenics"} · {copy.exercises.length} {copy.exercises.length===1?"Übung":"Übungen"}</p>
        <div className="flex flex-wrap gap-1">
          <button type="button" aria-label={copy.name+" bearbeiten"} className="btn-ghost min-h-11 px-2 text-xs" disabled={Boolean(draft)} onClick={()=>begin(copy,true)}>Bearbeiten</button>
          <button type="button" aria-label={copy.name+" zum Workout hinzufügen"} className="btn-ghost min-h-11 px-2 text-xs" disabled={!canAdd||copy.exercises.every(item=>selected.has(item.slug))}
            onClick={()=>{
              const additions=resolveWorkoutCopy(copy,starterExercises).filter(item=>!selected.has(item.slug));
              if(canAdd&&additions.length){onAdd(additions);setNotice("Kopie zum Workout hinzugefügt; bereits ausgewählte Übungen blieben unverändert.");}
            }}>Zum Workout</button>
          <button type="button" aria-label={copy.name+" löschen"} className="btn-ghost min-h-11 px-2 text-xs" disabled={Boolean(draft)} onClick={()=>setConfirmDelete(copy.id)}>Löschen</button>
        </div>
        {confirmDelete===copy.id&&<div className="flex flex-wrap gap-2">
          <button type="button" className="btn-ghost min-h-11 px-2 text-xs" onClick={()=>{if(store(list=>list.filter(item=>item.id!==copy.id),"Workout-Kopie gelöscht."))setConfirmDelete(null);}}>Löschen bestätigen</button>
          <button type="button" className="btn-ghost min-h-11 px-2 text-xs" onClick={()=>setConfirmDelete(null)}>Behalten</button>
        </div>}
      </li>)}
    </ul>}
    {!canAdd&&Boolean(copies?.length)&&<p className="text-xs text-muted">Zum Workout hinzufügen erst mit dem vorhandenen Arena-Zugang.</p>}
    {notice&&<p role="status" className="text-xs text-accent">{notice}</p>}
  </section>;
}
