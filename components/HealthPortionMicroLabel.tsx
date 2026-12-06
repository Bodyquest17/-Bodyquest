"use client";

import {useState} from "react";
import {dailyMicroKeys,portionMicroLabel,type MicroLabelBasis} from "@/lib/daily-micros.mjs";
import {micronutrients,microGroups,describeMicroAmounts,type MicroFields,type MicroKey} from "@/lib/supplement-micros.mjs";

export type PortionMicroDraft={basis:MicroLabelBasis;fields:MicroFields};
export const emptyPortionMicroDraft:PortionMicroDraft={basis:"portion",fields:{}};
type Props={draft:PortionMicroDraft;onChange:(draft:PortionMicroDraft)=>void;valid:boolean;quantity:number|null;unit:"g"|"ml"};
const fmt=new Intl.NumberFormat("de-DE",{maximumFractionDigits:6});
const groups=["vitamins","minerals","trace"] as const;

export function HealthPortionMicroLabel({draft,onChange,valid,quantity,unit}:Props){
  const {basis,fields:value}=draft;
  const setFields=(fields:MicroFields)=>onChange({basis,fields});
  const computed=describeMicroAmounts(portionMicroLabel(value,basis,quantity));
  const [picked,setPicked]=useState<MicroKey|"">("");
  const active=dailyMicroKeys.filter(id=>Object.hasOwn(value,id));
  const others=dailyMicroKeys.filter(id=>!Object.hasOwn(value,id));
  return <details className="min-w-0 rounded-lg border border-accent/20 p-2.5" data-bodyquest-portion-micro-label data-bodyquest-micro-per-100>
    <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Mikronährstoffe vom Etikett ergänzen{active.length>0?` (${active.length})`:""}</summary>
    <label className="grid gap-1 text-xs">Angabe auf dem Etikett
      <select aria-label="Angabe auf dem Etikett" className="field min-h-11 w-full min-w-0" value={basis}
        onChange={event=>{const next=event.target.value as MicroLabelBasis;if(next!==basis){setPicked("");onChange({basis:next,fields:{}});}}}>
        <option value="portion">Für die verzehrte Portion</option>
        <option value="per100" disabled={quantity===null}>Pro 100 {unit}</option>
      </select>
    </label>
    {quantity===null&&<p className="mt-1 text-xs text-muted">Für die Umrechnung gib oben ein eindeutiges Portionsgewicht ein, z. B. 150 g.</p>}
    <p className="mt-1 text-xs text-muted">Exakte Werte eintragen. Angaben wie „kleiner als“, Prozentwerte und unbekannte Werte leer lassen. Ein eingetragener Wert ersetzt für denselben Nährstoff den Katalogwert. Beim Wechsel der Etikettbasis werden die Felder geleert.</p>
    {basis==="per100"&&computed.length>0&&<div className="mt-2 text-xs" aria-live="polite">
      <p className="font-semibold">Für deine Portion ({quantity===null?"–":fmt.format(quantity)} {unit}):</p>
      <ul>{computed.map(row=><li key={row.id}>{row.label}: {fmt.format(row.amount)} {row.unit}</li>)}</ul>
    </div>}
    {active.length>0&&<div className="mt-2 grid gap-2">
      {active.map(id=><div key={id} className="flex items-end gap-2">
        <label className="grid min-w-0 flex-1 gap-1 text-xs">{micronutrients[id].label} ({micronutrients[id].unit})
          <input className="field min-h-11 w-full min-w-0" inputMode="decimal" maxLength={9}
            value={value[id]??""} onChange={event=>setFields({...value,[id]:event.target.value})}/>
        </label>
        <button type="button" className="btn-ghost min-h-11 px-2 text-xs" aria-label={`Etikettwert für ${micronutrients[id].label} entfernen`} onClick={()=>{
          const next={...value};delete next[id];setFields(next);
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
        onClick={()=>{if(picked&&others.includes(picked)){setFields({...value,[picked]:""});setPicked("");}}}>Wert ergänzen</button>
    </div>}
    {!valid&&<p role="alert" className="mt-2 text-xs text-accent">Bitte Etikettwert und Portionsmenge prüfen. Nur Zahlen ab 0 mit bis zu drei Nachkommastellen eingeben.</p>}
  </details>;
}
