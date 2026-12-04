"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, History } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import type { Mission } from "@/components/MissionCard";
import { filterQuestHistory, type QuestHistoryFilter, historyDayLabel, historyMonthLabel, questHistoryIndex, questMonthCells, summarizeHistoryDay } from "@/lib/questHistoryCalendar.mjs";

export type HistoryMission = Pick<Mission, "id" | "mission_date" | "title" | "status" | "xp">;

const weekLabels = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const historyFilters: {id: QuestHistoryFilter; label: string}[] = [
  {id:"all",label:"Alle"},
  {id:"done",label:"Erledigt"},
  {id:"pending",label:"In Prüfung"},
  {id:"rejected",label:"Abgelehnt"},
  {id:"open",label:"Offen"},
];

function historyStatus(m: HistoryMission) {
  switch (m.status) {
    case "approved":
    case "done": return { label: `+${m.xp} XP`, color: "text-accent" };
    case "pending": return { label: "In Prüfung", color: "text-muted" };
    case "rejected": return { label: "Abgelehnt", color: "text-muted" };
    default: return { label: "Offen", color: "text-muted" };
  }
}

export function QuestHistorySlider({ missions }: { missions: HistoryMission[] }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [filter, setFilter] = useState<QuestHistoryFilter>("all");
  const touch = useRef<{ x: number; y: number } | null>(null);
  const available = useMemo(() => questHistoryIndex(missions), [missions]);
  const { days, byDate, months } = useMemo(() => filter === "all" ? available : questHistoryIndex(filterQuestHistory(missions, filter)), [available, missions, filter]);
  const index = Math.max(0, days.findIndex(([date]) => date === picked));
  const day = days[index];
  const monthIndex = Math.max(0, months.findIndex(([month]) => month === day?.[0].slice(0,7)));
  const month = months[monthIndex]?.[0];
  const totals = day ? summarizeHistoryDay(available.byDate.get(day[0]) ?? day[1]) : null;

  function moveMonth(delta: number) {
    const next = months[monthIndex + delta];
    if (next) setPicked(next[1]);
  }

  function move(delta: number) {
    const next = days[index + delta];
    if (next) setPicked(next[0]);
  }

  return (
    <section id="quest-history" className="mt-8 min-w-0 scroll-m-4" aria-labelledby="quest-history-heading">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="quest-history-heading" className="font-display text-2xl font-semibold">Verlauf</h2>
        {days.length > 1 && <span className="text-xs text-muted">Wischen oder blättern</span>}
      </div>
      {available.days.length > 0 && <div className="mb-3 grid gap-2" data-bodyquest-history-filters>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Verlauf nach Status filtern">
          {historyFilters.map(({id,label}) => (
            <button type="button" key={id} aria-pressed={filter === id}
              className={`${filter === id ? "btn-primary" : "btn-ghost"} min-h-11 px-2.5 text-xs`}
              onClick={() => setFilter(id)}>{label}</button>
          ))}
        </div>
        <p role="status" className="text-xs text-muted">
          {filter === "all" ? "Alle geladenen Missionen" : days.length === 0 ? "Keine Treffer in den geladenen Tagen" : `${days.length} ${days.length === 1 ? "passender Tag" : "passende Tage"}`}
        </p>
      </div>}
      {day ? (
        <div className="card space-y-3">
          {month && <details className="rounded-xl border border-accent/25 p-2.5" data-bodyquest-history-calendar>
            <summary className="min-h-11 cursor-pointer rounded-lg py-3 text-sm font-semibold text-accent focus-visible:outline focus-visible:outline-accent">
              <CalendarDays size={16} aria-hidden="true" className="mr-1 inline-block" /> Kalender öffnen
            </summary>
            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-2" role="group" aria-label="Kalendermonat wechseln">
                <button type="button" className="btn-ghost min-h-11 min-w-11 px-2" aria-label="Älterer Monat" onClick={() => moveMonth(1)} disabled={monthIndex + 1 >= months.length}><ArrowLeft size={18} aria-hidden="true" /></button>
                <p className="text-center text-sm font-semibold" aria-live="polite">{historyMonthLabel(month)}</p>
                <button type="button" className="btn-ghost min-h-11 min-w-11 px-2" aria-label="Neuerer Monat" onClick={() => moveMonth(-1)} disabled={monthIndex === 0}><ArrowRight size={18} aria-hidden="true" /></button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center" role="group" aria-label={`Tage im ${historyMonthLabel(month)}`}>
                {weekLabels.map(label => <span key={label} aria-hidden="true" className="py-1 text-xs text-muted">{label}</span>)}
                {questMonthCells(month).map((date, cell) => {
                  if (!date) return <span key={`blank-${cell}`} aria-hidden="true" />;
                  const count = byDate.get(date)?.length ?? 0;
                  if (!count) return <span key={date} aria-hidden="true" className="grid h-10 place-items-center text-xs text-muted/60">{Number(date.slice(-2))}</span>;
                  const active = day[0] === date;
                  return <button key={date} type="button" aria-pressed={active} onClick={() => setPicked(date)}
                    aria-label={`${historyDayLabel(date)}: ${count} ${count === 1 ? "Mission" : "Missionen"}`}
                    className={`grid h-10 min-w-0 place-items-center rounded-lg border px-0 text-xs font-semibold motion-safe:transition-colors focus-visible:outline focus-visible:outline-accent ${active ? "border-accent bg-accent text-bg" : "border-accent/50 bg-accent/10 text-accent hover:bg-accent/20"}`}>
                    {Number(date.slice(-2))}
                  </button>;
                })}
              </div>
              <p className="text-xs text-muted">Goldene Tage haben Einträge für den gewählten Filter. Nachgeladene Missionen erscheinen auch hier.</p>
            </div>
          </details>}
          <div className="flex items-center justify-between gap-2" role="group" aria-label="Verlaufstage wechseln">
            <button type="button" className="btn-ghost min-h-11 px-2.5" aria-label="Neuerer Tag" onClick={() => move(-1)} disabled={index === 0}><ArrowLeft size={18} aria-hidden="true" /></button>
            <p className="text-sm font-semibold tabular-nums text-accent" aria-live="polite">Tag {index + 1} von {days.length}</p>
            <button type="button" className="btn-ghost min-h-11 px-2.5" aria-label="Älterer Tag" onClick={() => move(1)} disabled={index + 1 >= days.length}><ArrowRight size={18} aria-hidden="true" /></button>
          </div>
          <div
            className="min-w-0 touch-pan-y border-t border-accent/15 pt-3"
            onTouchStart={event => {
              const point = event.touches[0];
              touch.current = event.touches.length === 1 && point ? { x: point.clientX, y: point.clientY } : null;
            }}
            onTouchCancel={() => { touch.current = null; }}
            onTouchEnd={event => {
              const from = touch.current, to = event.changedTouches[0];
              touch.current = null;
              if (!from || !to || event.touches.length) return;
              const x = to.clientX - from.x, y = to.clientY - from.y;
              if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.4) move(x < 0 ? 1 : -1);
            }}
          >
            <h3 className="mb-2 font-semibold" aria-live="polite">{historyDayLabel(day[0])}</h3>
            {totals && <p className="mb-3 text-xs text-muted">
              Gesamt am Tag: {totals.done} erledigt · {totals.pending} in Prüfung · {totals.rejected} abgelehnt · {totals.open} offen · <strong className="text-accent">{totals.xp} XP</strong>
            </p>}
            <ul className="grid gap-1.5 text-sm">
              {day[1].map(mission => {
                const state = historyStatus(mission);
                return <li key={mission.id} className="flex justify-between gap-2"><span className="min-w-0 break-words">{mission.title}</span><span className={`shrink-0 ${state.color}`}>{state.label}</span></li>;
              })}
            </ul>
          </div>
        </div>
      ) : available.days.length > 0 ? (
        <EmptyState icon={History} title="Keine Missionen mit diesem Status" text="Wähle einen anderen Filter oder lade ältere Missionen, wenn weitere verfügbar sind." />
      ) : <EmptyState icon={History} title="Noch kein Verlauf" text="Hier siehst du deine vergangenen Missionen." />}
    </section>
  );
}
