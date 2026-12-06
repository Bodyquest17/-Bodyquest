"use client";

import {useState} from "react";
import {dailyMicroKeys} from "@/lib/daily-micros.mjs";
import {micronutrients,microGroups,type MicroFields,type MicroKey} from "@/lib/supplement-micros.mjs";

type Props={value:MicroFields;onChange:(value:MicroFields)=>void;valid:boolean};
const groups=["vitamins","minerals","trace"] as const;

export function HealthPortionMicroLabel({value,onChange,valid}:Props){
  const [picked,setPicked]=useState<MicroKey|"">("");
  const active=dailyMicroKeys.filter(id=>Object.hasOwn(value,id));
  const others=dailyMicroKeys.filter(id=>!Object.hasOwn(value,id));
  return <details className="min-w-0 rounded-lg border border-accent/20 p-2.5" data-bodyquest-portion-micro-label>
    <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Mikronährstoffe vom Etikett ergänzen{active.length>0?` (${active.length})`:""}</summary>
    <p className="text-xs text-muted">Nur den exakten Wert für deine tatsächlich verzehrte Portion eintragen, nicht pauschal pro 100 g/ml oder in Prozent. Angaben wie „kleiner als“ und unbekannte Werte leer lassen. Ein eingetragener Wert ersetzt für denselben Nährstoff den Katalogwert.</p>
    {active.length>0&&<div className="mt-2 grid gap-2">
      {active.map(id=><div key={id} className="flex items-end gap-2">
        <label className="grid min-w-0 flex-1 gap-1 text-xs">{micronutrients[id].label} ({micronutrients[id].unit})
          <input className="field min-h-11 w-full min-w-0" inputMode="decimal" maxLength={9}
            value={value[id]??""} onChange={event=>onChange({...value,[id]:event.target.value})}/>
        </label>
        <button type="button" className="btn-ghost min-h-11 px-2 text-xs" aria-label={`Etikettwert für ${micronutrients[id].label} entfernen`} onClick={()=>{
          const next={...value};delete next[id];onChange(next);
        }}>Entfernen</button>
      </div>)}
    </div>}
    {others.length>0&&<div className="mt-2 flex flex-wrap items-end gap-2">
      <label className="grid min-w-0 flex-1 gap-1 text-xs">Nährstoff vom Etikett
        <select className="field min-h-11 w-full min-w-0" value={picked} onChange={event=>setPicked(event.target.value as MicroKey|"")}>
          <option value="">Bitte auswählen</option>
          {groups.map(group=><optgroup key={group} label={microGroups[group]}>
            {others.filter(id=>micronutrients[id].group===group).map(id=><option key={id} value={id}>{micronutrients[id].label}</option>)}
          </optgroup>)}
        </select>
      </label>
      <button type="button" disabled={!picked||!others.includes(picked)} className="btn-ghost min-h-11 px-2 text-xs"
        onClick={()=>{if(picked&&others.includes(picked)){onChange({...value,[picked]:""});setPicked("");}}}>Wert ergänzen</button>
    </div>}
    {!valid&&<p role="alert" className="mt-2 text-xs text-accent">Nur Zahlen ab 0 mit bis zu drei Nachkommastellen eingeben.</p>}
  </details>;
}
