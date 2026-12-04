"use client";

import { useState } from "react";
import { ListStart } from "lucide-react";
import { starterExercises, type Exercise } from "@/lib/arenaExercises";
import { arenaRoutines,routineExercises } from "@/lib/arenaRoutines.mjs";

export function ArenaRoutinePicker({ chosen, canAdd, onAdd }: {chosen:Exercise[];canAdd:boolean;onAdd:(exercises:Exercise[])=>void}) {
  const [picked,setPicked]=useState(arenaRoutines[0].id);
  const [notice,setNotice]=useState("");
  const routine=arenaRoutines.find(item=>item.id===picked) ?? arenaRoutines[0];
  const items=routineExercises(routine,starterExercises);
  const additions=items.filter(item=>!chosen.some(exercise=>exercise.slug===item.slug));
  return <details id="arena-workout-templates" className="card scroll-m-4">
    <summary className="cursor-pointer font-semibold text-accent"><ListStart size={18} aria-hidden="true" className="mr-2 inline"/> Workout-Vorlagen</summary>
    <div className="mt-3 grid gap-2">
      <label className="grid gap-1 text-sm font-semibold">Vorlage wählen
        <select className="field" value={picked} onChange={event=>{setPicked(event.target.value);setNotice("");}}>
          {arenaRoutines.map(item=><option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>
      <p className="text-sm text-muted">{routine.description}</p>
      <ul className="flex flex-wrap gap-1.5" aria-label="Übungen dieser Vorlage">
        {items.map(item=><li key={item.slug} className="rounded-full border border-accent/20 px-2 py-1 text-xs text-muted">{item.name}</li>)}
      </ul>
      <button type="button" className="btn-primary px-2.5 text-sm" disabled={!canAdd || !additions.length}
        onClick={()=>{
          if (!canAdd || !additions.length) return;
          onAdd(items);
          setNotice(additions.length===1?"Eine Übung hinzugefügt.":`${additions.length} Übungen hinzugefügt.`);
        }}>
        Vorlage zum Workout hinzufügen
      </button>
      {notice && <p role="status" className="text-sm text-accent">{notice}</p>}
      <p className="text-xs text-muted">{!canAdd ? "Vorlagen kannst du ansehen. Zum Workout hinzufügen erst mit dem vorhandenen Arena-Zugang." :
        !items.length ? "Diese Vorlage ist im aktuellen Katalog nicht verfügbar." :
        !additions.length ? "Alle Übungen dieser Vorlage sind bereits ausgewählt." :
        `${routine.tag} · Deine bisherigen Übungen bleiben ausgewählt. Die Vorlage startet oder speichert nichts automatisch.`}</p>
    </div>
  </details>;
}
