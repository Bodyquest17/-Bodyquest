"use client";
import {
  describeMicroAmounts, microGroups, micronutrients,totalSupplementMicros,
  type MicroAmounts,type MicroFields,type MicroGroup,type MicroKey,
} from "@/lib/supplement-micros.mjs";
import type {NutritionSupplement,PortionUnit} from "@/lib/health-macros.mjs";

export const portionWords:Record<PortionUnit,[string,string]> = {
  tablet:["Tablette","Tabletten"],capsule:["Kapsel","Kapseln"],
  sachet:["Portionsbeutel","Portionsbeutel"],bottle:["Trinkfläschchen","Trinkfläschchen"],
  drop:["Tropfen","Tropfen"],ml:["ml","ml"],
};
const fmt=new Intl.NumberFormat("de-DE",{maximumFractionDigits:6});
export function labelledPortion(count:number,unit:PortionUnit){return fmt.format(count)+" "+portionWords[unit][count===1?0:1];}
const groups=Object.entries(microGroups) as [MicroGroup,string][];

export function MicroRows({amounts}:{amounts:MicroAmounts}){
  const values=describeMicroAmounts(amounts);
  return <div className="grid min-w-0 gap-2 text-xs">
    {groups.map(([group,label])=>{
      const rows=values.filter(row=>row.group===group);
      return rows.length>0&&<div key={group} className="min-w-0 rounded-lg border border-accent/15 px-2.5 py-2">
        <p className="mb-1 font-semibold text-accent">{label}</p>
        <dl className="grid gap-1">
          {rows.map(row=><div key={row.id} className="flex items-start justify-between gap-2">
            <dt className="min-w-0 break-words">{row.label}</dt>
            <dd className="shrink-0 text-end tabular-nums text-muted">{fmt.format(row.amount)} {row.unit}</dd>
          </div>)}
        </dl>
      </div>;
    })}
  </div>;
}

export function HealthSupplementMicroDay({entries,ready}:{entries:NutritionSupplement[];ready:boolean}){
  const {totals,withLabel,withoutLabel}=totalSupplementMicros(entries);
  return <details className="rounded-xl border border-accent/20 p-2.5" data-bodyquest-supplement-micro-day>
    <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Mikronährstoffe aus Supplements{withLabel>0?` · ${withLabel} Einträge`:""}</summary>
    <div className="grid gap-2 pb-1">
      <p className="text-xs text-muted">Summe für den ausgewählten Tag aus erfassten Supplement-Etiketten. Nicht enthalten: Mahlzeiten, undeklarierte Werte und die alte Checkliste. Kein Tagesziel oder Hinweis auf einen Mangel.</p>
      {!ready&&<p className="text-xs text-muted">Tageswerte sind in diesem Browser noch nicht verfügbar.</p>}
      {ready&&withLabel===0&&<p className="text-sm text-muted">Noch keine Mikronährstoffwerte für diesen Tag eingetragen.</p>}
      {withLabel>0&&<MicroRows amounts={totals}/>}
      {withoutLabel>0&&<p className="text-xs text-muted">{withoutLabel} {withoutLabel===1?"Eintrag ohne Mikronährstoffangaben":"Einträge ohne Mikronährstoffangaben"}. Fehlend bedeutet nicht null.</p>}
    </div>
  </details>;
}

export function ManualMicroFields({values,onChange}:{values:MicroFields;onChange:(next:MicroFields)=>void}){
  return <details className="rounded-lg border border-accent/20 p-2">
    <summary className="min-h-11 cursor-pointer py-2 text-xs font-semibold">Vitamine, Mineralstoffe und weitere Werte</summary>
    <p className="pb-2 text-xs text-muted">Nur die auf deinem Etikett angegebenen Mengen eintragen. Achte auf die Einheit: 1 mg = 1.000 µg. Leere Felder bleiben unbekannt.</p>
    {groups.map(([group,label])=><details key={group} className="border-t border-accent/15">
      <summary className="min-h-11 cursor-pointer py-2 text-xs font-semibold">{label}</summary>
      <div className="grid grid-cols-2 gap-2 pb-2">
        {(Object.entries(micronutrients) as [MicroKey,(typeof micronutrients)[MicroKey]][]).filter(([,meta])=>meta.group===group).map(([id,meta])=>
          <label key={id} className="grid min-w-0 gap-1 break-words text-xs">{meta.label} ({meta.unit})
            <input className="field min-h-11 w-full min-w-0 text-sm" inputMode="decimal" maxLength={9}
              value={values[id]??""} onChange={event=>onChange({...values,[id]:event.target.value})}/>
          </label>)}
      </div>
    </details>)}
  </details>;
}
