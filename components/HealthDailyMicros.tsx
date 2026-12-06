"use client";
import {useEffect,useMemo,useState} from "react";
import {dailyMicroBalance,dailyMicroKeys,microReferenceSource} from "@/lib/daily-micros.mjs";
import {micronutrients,microGroups,type MicroAmounts,type MicroKey} from "@/lib/supplement-micros.mjs";
import {parseNutritionNumber} from "@/lib/health-macros.mjs";

type Entries=Pick<Parameters<typeof dailyMicroBalance>[0],"meals"|"drinks"|"supplements">;
const fmt=new Intl.NumberFormat("de-DE",{maximumFractionDigits:4});
function quantity(value:number|null,unit:string){
  return value===null?"–":(value>0&&value<0.0001?"< 0,0001":fmt.format(value))+" "+unit;
}

export function HealthDailyMicros({meals,supplements,drinks,goals,ready,goalsReady,age,onSaveGoals}:Entries&{
  goals:MicroAmounts;ready:boolean;goalsReady:boolean;age:number;onSaveGoals:(next:MicroAmounts)=>boolean;
}){
  const [reference,setReference]=useState<boolean|null>(null);
  const [showAll,setShowAll]=useState(false);
  const [key,setKey]=useState<MicroKey>("magnesium");
  const [draft,setDraft]=useState<string|null>(null);
  const [status,setStatus]=useState("");
  useEffect(()=>{setDraft(null);setStatus("");},[key]);
  const adult=Number.isFinite(age)&&age>=18;
  const knownMinor=Number.isFinite(age)&&age>0&&age<18;
  const showReference=!knownMinor&&(reference??adult);
  const rows=useMemo(()=>dailyMicroBalance({meals,supplements,drinks,goals,showReference}),[meals,supplements,drinks,goals,showReference]);
  const visible=rows.filter(row=>row.total!==null||row.targetKind==="personal"||(showAll&&row.goal!==null));
  const targetUnit=micronutrients[key].unit;
  const value=draft??(goals[key]===undefined?"":String(goals[key]));
  return <details className="rounded-xl border border-accent/20 p-2.5" data-bodyquest-daily-micro-balance>
    <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Mikronährstoffe: Tagesbilanz</summary>
    <div className="grid gap-3">
      <p className="text-xs text-muted">Nur bekannte Werte aus den erfassten Lebensmitteln, Getränken und Supplement-Etiketten. Nicht erfasste Werte sind nicht null. Die Bilanz bestimmt keinen individuellen Bedarf, zeigt keinen Mangel an und empfiehlt keine Supplement-Dosis.</p>
      {!knownMinor&&<label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" checked={showReference} onChange={event=>setReference(event.target.checked)}/>
        Allgemeine EU-Referenzwerte für Erwachsene anzeigen
      </label>}
      <p className="text-xs text-muted"><a href={microReferenceSource} className="underline" target="_blank" rel="noreferrer">EU-Nährstoffbezugswerte für die Kennzeichnung (Anhang XIII)</a>. Sie sind weder ein persönliches Ziel noch eine sichere Höchstmenge.</p>
      {!ready&&<p className="text-sm text-muted">Die Tagesdaten sind noch nicht verfügbar.</p>}
      {ready&&visible.length===0&&<p className="text-sm text-muted">Noch keine bekannten Mikronährstoffwerte oder eigenen Ziele für diese Ansicht.</p>}
      {ready&&(Object.keys(microGroups) as (keyof typeof microGroups)[]).map(group=>{
        const groupRows=visible.filter(row=>row.group===group);
        return groupRows.length>0&&<section key={group} className="grid gap-1">
          <h3 className="text-sm font-semibold">{microGroups[group]}</h3>
          {groupRows.map(row=><article key={row.id} data-bodyquest-micro-balance-row={row.id}
            className="grid min-w-0 gap-1.5 rounded-lg bg-white/5 px-2.5 py-2">
            <h4 className="text-sm font-semibold">{row.label}</h4>
            <dl className="grid min-w-0 grid-cols-3 gap-1 text-xs">
              <div><dt className="text-muted">Erfasst</dt><dd className="break-words tabular-nums" data-field="intake">{quantity(row.total,row.unit)}</dd></div>
              <div><dt className="text-muted">{row.targetKind==="personal"?"Eigenes Ziel":row.targetKind==="reference"?"EU-Referenz":"Kein Ziel"}</dt><dd className="break-words tabular-nums" data-field="goal">{quantity(row.goal,row.unit)}</dd></div>
              <div><dt className="text-muted">Differenz</dt><dd className="break-words tabular-nums" data-field="delta">{row.delta===null?"–":
                row.delta===0?"0 "+row.unit:quantity(Math.abs(row.delta),row.unit)+(row.delta>0?" darunter":" darüber")}</dd></div>
            </dl>
            <p className="text-xs text-muted">Essen &amp; Getränke: {quantity(row.food,row.unit)} · Supplements: {quantity(row.supplement,row.unit)}</p>
            <p className="text-xs text-muted">{row.covered} von {row.recorded} erfassten Positionen mit Wert{row.covered<row.recorded?" · Bilanz unvollständig":""}</p>
          </article>)}
        </section>;
      })}
      {showReference&&<button type="button" className="btn-ghost min-h-11 text-sm" onClick={()=>setShowAll(value=>!value)}>
        {showAll?"Nur erfasste Werte und eigene Ziele":"Alle Referenzwerte anzeigen"}
      </button>}
      <details className="rounded-lg border border-accent/20 p-2">
        <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Eigenen Zielwert hinterlegen</summary>
        <form className="grid gap-2" onSubmit={event=>{
          event.preventDefault();
          const target=value.trim()?parseNutritionNumber(value,100000):null;
          if(value.trim()&&(target===null||target<=0)){setStatus("Bitte eine gültige positive Menge in der angezeigten Einheit eingeben.");return;}
          const next={...goals};
          if(target===null)delete next[key];else next[key]=target;
          setStatus(onSaveGoals(next)?target===null?"Eigener Zielwert entfernt.":"Eigener Zielwert gespeichert.":"Zielwert konnte nicht gespeichert werden.");
        }}>
          <p className="text-xs text-muted">Nur einen bereits festgelegten Zielwert übernehmen, zum Beispiel aus deiner Ernährungsberatung. Gilt nur für dein Konto auf diesem Gerät. Leerlassen entfernt den eigenen Zielwert.</p>
          <label className="grid gap-1 text-xs">Nährstoff
            <select className="field min-h-11 min-w-0 w-full text-sm" aria-label="Nährstoff für eigenes Ziel"
              value={key} onChange={event=>setKey(event.target.value as MicroKey)}>
              {dailyMicroKeys.map(id=><option key={id} value={id}>{micronutrients[id].label}</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-xs">Eigenes Tagesziel ({targetUnit})
            <input className="field min-h-11 min-w-0 w-full text-sm" inputMode="decimal" maxLength={9}
              value={value} onChange={event=>{setDraft(event.target.value);setStatus("");}}/>
          </label>
          <button type="submit" className="btn-primary min-h-11 text-sm" disabled={!goalsReady}>Zielwert speichern</button>
          {status&&<p role="status" className="text-xs text-muted">{status}</p>}
        </form>
      </details>
      <p className="text-xs text-muted">Alte unzugeordnete Mahlzeiten und die reine Supplement-Checkliste sind nicht enthalten. Bei gespeicherten Rezepten zählt jede Zutat einzeln zur Datenabdeckung.</p>
    </div>
  </details>;
}
