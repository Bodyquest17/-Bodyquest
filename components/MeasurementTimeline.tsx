"use client";

import { useState } from "react";
import { LineChart } from "lucide-react";
import { chartCoordinates, measurementTimeline, toLocalProgressDate, type ProgressRange } from "@/lib/progressMeasurements.mjs";

type Metric<T>={key:keyof T;label:string;unit:string};
const ranges=[{value:30,label:"30 Tage"},{value:90,label:"90 Tage"},{value:"all",label:"Gesamt"}] as const;
const valueFormat=new Intl.NumberFormat("de-DE",{maximumFractionDigits:2});
const differenceFormat=new Intl.NumberFormat("de-DE",{maximumFractionDigits:2,signDisplay:"exceptZero"});
const dateFormat = new Intl.DateTimeFormat("de-DE",{day:"2-digit",month:"2-digit",year:"numeric",timeZone:"UTC"});

export function MeasurementTimeline<T extends {log_date:string}>({rows,metrics,state}:{rows:T[];metrics:readonly Metric<T>[];state:"loading"|"failed"|"ready"}) {
  const [picked,setPicked]=useState(0);
  const [range,setRange]=useState<ProgressRange>("all");
  const [limit,setLimit]=useState(5);
  const active=metrics[picked];
  const points=state==="ready" ? measurementTimeline(rows,active.key,range,toLocalProgressDate(new Date())) : [];
  const first=points[0],last=points.at(-1);
  const coordinates=chartCoordinates(points);
  const path=coordinates.map((point,index)=>`${index===0?"M":"L"}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
  const recent=[...points].reverse().slice(0,limit);
  return (
    <section id="measurements-trend" className="card grid gap-3 scroll-m-4" aria-labelledby="measurements-trend-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="measurements-trend-heading" className="flex items-center gap-2 font-display text-xl font-semibold"><LineChart className="text-accent" size={20} aria-hidden="true"/> Körperdaten im Verlauf</h2>
        <a href="#measurements-entry" className="py-2 text-sm text-accent underline underline-offset-2">Messung eintragen</a>
      </div>
      {state==="loading" && <p role="status" className="text-sm text-muted">Messungen werden geladen …</p>}
      {state==="failed" && <p className="text-sm text-muted">Körperdaten konnten nicht geladen werden.</p>}
      {state==="ready" && <>
        <label className="grid gap-1 text-sm font-semibold">Messwert
          <select className="field" value={picked} onChange={event=>{setPicked(Number(event.target.value));setLimit(5);}}>
            {metrics.map((metric,index)=><option key={String(metric.key)} value={index}>{metric.label}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Zeitraum">
          {ranges.map(option=><button type="button" key={option.value} aria-pressed={range===option.value}
            className={`${range===option.value?"btn-primary":"btn-ghost"} px-1 text-xs`} onClick={()=>{setRange(option.value);setLimit(5);}}>{option.label}</button>)}
        </div>
        {last && first ? <>
          <div className="grid grid-cols-2 gap-2 text-sm" aria-live="polite">
            <div className="min-w-0 rounded-lg bg-accent/5 p-2.5">
              <p className="text-xs text-muted">Letzte Messung · {dateFormat.format(last.ms)}</p>
              <p className="font-bold tabular-nums text-accent">{valueFormat.format(last.value)} {active.unit}</p>
            </div>
            <div className="min-w-0 rounded-lg bg-accent/5 p-2.5">
              <p className="text-xs text-muted">Änderung im Zeitraum</p>
              <p className="font-bold tabular-nums">{points.length>1?`${differenceFormat.format(last.value-first.value)} ${active.unit}`:"–"}</p>
            </div>
          </div>
          {points.length>1 ? <figure>
            <svg viewBox="0 0 300 122" className="w-full text-accent" role="img" aria-label={`Zeitlicher Verlauf: ${active.label}`}>
              <path d="M12,102 H288 M12,61 H288 M12,20 H288" fill="none" stroke="currentColor" opacity=".18" />
              <path d={path} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
              {coordinates.length<=60 && coordinates.map(p=><circle key={p.date} cx={p.x} cy={p.y} r="2.8" fill="currentColor"/>)}
            </svg>
            <figcaption className="flex justify-between gap-2 text-xs text-muted"><span>{dateFormat.format(first.ms)}</span><span>{dateFormat.format(last.ms)}</span></figcaption>
          </figure> : <p className="text-xs text-muted">Für einen Verlauf braucht es mindestens zwei Messungen an unterschiedlichen Tagen.</p>}
          <details className="rounded-xl border border-accent/20 p-3">
            <summary className="cursor-pointer text-sm font-semibold">Einzelwerte · {points.length} {points.length===1?"Eintrag":"Einträge"}</summary>
            <ul className="mt-2 grid gap-2 text-sm">
              {recent.map(p=><li key={p.date} className="flex justify-between gap-2"><time dateTime={p.date} className="text-muted">{dateFormat.format(p.ms)}</time><strong>{valueFormat.format(p.value)} {active.unit}</strong></li>)}
            </ul>
            {limit<points.length && <button type="button" onClick={()=>setLimit(n=>n+5)} className="mt-2 min-h-11 text-sm underline underline-offset-2">Weitere Einzelwerte anzeigen</button>}
          </details>
        </> : <p role="status" className="text-sm text-muted">In diesem Zeitraum gibt es für {active.label} noch keinen gespeicherten Messwert.</p>}
      </>}
    </section>
  );
}
