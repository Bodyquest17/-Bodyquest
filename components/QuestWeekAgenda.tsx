"use client";
import {plannedActivity,weekDays,weekSportUnits,type WeekSlot} from "@/lib/weeklyQuestPlan.mjs";

export function QuestWeekAgenda({week,today,onEdit}:{week:WeekSlot[];today:number;onEdit:(day:number)=>void}){
  const agenda=weekDays.map(({index,label})=>({index,label,rest:week[index]?.kind==="recovery",units:weekSportUnits(week[index])}));
  const scheduled=agenda.filter(day=>day.units.length>0);
  const total=scheduled.reduce((sum,day)=>sum+day.units.length,0);
  const rows=agenda.filter(day=>day.rest||day.units.length>0);
  return <details className="rounded-xl border border-accent/20 p-3" data-bodyquest-week-agenda>
    <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Wochenübersicht · {total} {total===1?"Einheit":"Einheiten"}</summary>
    {rows.length>0?<ol className="grid gap-1" aria-label="Alle geplanten Einheiten der Woche">
      {rows.map(({index,label,rest,units})=><li key={index} aria-current={index===today?"date":undefined}
        className="grid gap-1 rounded-lg border-b border-accent/15 pb-2 last:border-b-0">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <h3 className="text-sm font-semibold">{label}{index===today&&<span className="ms-2 text-xs font-normal text-accent">Heute</span>}</h3>
          <button type="button" className="btn-ghost min-h-11 px-2 text-xs" aria-label={`${label} im Wochenplan bearbeiten`}
            onClick={()=>onEdit(index)}>Bearbeiten</button>
        </div>
        {rest?<p className="text-xs text-muted">Ruhetag</p>:<ul className="grid gap-1">
          {units.map((unit,i)=><li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-2 text-sm">
            <span className="min-w-[4.75rem] text-xs tabular-nums text-accent">{unit.time?unit.time+" Uhr":"Ohne Uhrzeit"}</span>
            <span className="min-w-0 break-words">{plannedActivity(unit)}</span>
          </li>)}
        </ul>}
      </li>)}
    </ol>:<p className="text-sm text-muted">Noch keine Sporteinheiten oder Ruhetage eingetragen.</p>}
    {rows.length>0&&<p className="mt-2 text-xs text-muted">Zeigt die gespeicherte Sportwoche. Tage ohne Planung werden hier ausgeblendet.</p>}
  </details>;
}
