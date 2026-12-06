"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, History } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import type { Mission } from "@/components/MissionCard";
import {useBodyQuestLocale} from "@/lib/use-bodyquest-locale";
import {QUEST_HISTORY_COPY} from "@/lib/quest-history-locale";
import { filterQuestHistory, type QuestHistoryFilter, questHistoryIndex, questMonthCells, summarizeHistoryDay } from "@/lib/questHistoryCalendar.mjs";

export type HistoryMission = Pick<Mission, "id" | "mission_date" | "title" | "status" | "xp">;

const filterKeys:QuestHistoryFilter[]=["all","done","pending","rejected","open"];

export function QuestHistorySlider({ missions }: { missions: HistoryMission[] }) {
  const {language,direction}=useBodyQuestLocale();
  const [title,swipe,filterLabel,all,done,pending,rejected,open,loaded,noResults,matching,calendar,monthNav,olderMonth,newerMonth,
    calendarDays,missionCount,calendarHelp,dayNav,newerDay,olderDay,dayIndex,tally,total,noMatchTitle,noMatchHelp,emptyTitle,emptyHelp]=QUEST_HISTORY_COPY[language];
  const filters={all,done,pending,rejected,open};
  const locale=language==="ar"?"ar-u-ca-gregory-nu-arab":language;
  const formats=useMemo(()=>({
    day:new Intl.DateTimeFormat(locale,{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}),
    month:new Intl.DateTimeFormat(locale,{month:"long",year:"numeric",timeZone:"UTC"}),
    weekday:new Intl.DateTimeFormat(locale,{weekday:"narrow",timeZone:"UTC"}),
    number:new Intl.NumberFormat(locale),
  }),[locale]);
  const dayLabel=(date:string)=>formats.day.format(new Date(date+"T00:00:00Z"));
  const monthLabel=(date:string)=>formats.month.format(new Date(date+"-01T00:00:00Z"));
  const n=(number:number)=>formats.number.format(number);
  const weekLabels=Array.from({length:7},(_,i)=>formats.weekday.format(new Date(Date.UTC(2026,0,i+5))));
  const flip=direction==="rtl"?"rotate-180":undefined;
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
    <section id="quest-history" className="mt-8 min-w-0 scroll-m-4" aria-labelledby="quest-history-heading" lang={language} dir={direction} data-bodyquest-history-locale>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="quest-history-heading" className="font-display text-2xl font-semibold">{title}</h2>
        {days.length > 1 && <span className="text-xs text-muted">{swipe}</span>}
      </div>
      {available.days.length > 0 && <div className="mb-3 grid gap-2" data-bodyquest-history-filters>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={filterLabel}>
          {filterKeys.map(id => (
            <button type="button" key={id} aria-pressed={filter === id}
              className={`${filter === id ? "btn-primary" : "btn-ghost"} min-h-11 px-2.5 text-xs`}
              onClick={() => setFilter(id)}>{filters[id]}</button>
          ))}
        </div>
        <p role="status" className="text-xs text-muted">
          {filter === "all" ? loaded : days.length === 0 ? noResults : matching.replace("{count}",n(days.length))}
        </p>
      </div>}
      {day ? (
        <div className="card space-y-3">
          {month && <details className="rounded-xl border border-accent/25 p-2.5" data-bodyquest-history-calendar>
            <summary className="min-h-11 cursor-pointer rounded-lg py-3 text-sm font-semibold text-accent focus-visible:outline focus-visible:outline-accent">
              <CalendarDays size={16} aria-hidden="true" className="me-1 inline-block" /> {calendar}
            </summary>
            <div className="grid gap-2">
              <div className="flex items-center justify-between gap-2" role="group" aria-label={monthNav}>
                <button type="button" className="btn-ghost min-h-11 min-w-11 px-2" aria-label={olderMonth} onClick={() => moveMonth(1)} disabled={monthIndex + 1 >= months.length}><ArrowLeft size={18} aria-hidden="true" className={flip} /></button>
                <p className="text-center text-sm font-semibold" aria-live="polite">{monthLabel(month)}</p>
                <button type="button" className="btn-ghost min-h-11 min-w-11 px-2" aria-label={newerMonth} onClick={() => moveMonth(-1)} disabled={monthIndex === 0}><ArrowRight size={18} aria-hidden="true" className={flip} /></button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center" role="group" aria-label={calendarDays.replace("{month}",monthLabel(month))}>
                {weekLabels.map((label,i) => <span key={i} aria-hidden="true" className="py-1 text-xs text-muted">{label}</span>)}
                {questMonthCells(month).map((date, cell) => {
                  if (!date) return <span key={`blank-${cell}`} aria-hidden="true" />;
                  const count = byDate.get(date)?.length ?? 0;
                  if (!count) return <span key={date} aria-hidden="true" className="grid h-10 place-items-center text-xs text-muted/60">{n(Number(date.slice(-2)))}</span>;
                  const active = day[0] === date;
                  return <button key={date} type="button" aria-pressed={active} onClick={() => setPicked(date)}
                    aria-label={dayLabel(date)+": "+missionCount.replace("{count}",n(count))}
                    className={`grid h-10 min-w-0 place-items-center rounded-lg border px-0 text-xs font-semibold motion-safe:transition-colors focus-visible:outline focus-visible:outline-accent ${active ? "border-accent bg-accent text-bg" : "border-accent/50 bg-accent/10 text-accent hover:bg-accent/20"}`}>
                    {n(Number(date.slice(-2)))}
                  </button>;
                })}
              </div>
              <p className="text-xs text-muted">{calendarHelp}</p>
            </div>
          </details>}
          <div className="flex items-center justify-between gap-2" role="group" aria-label={dayNav}>
            <button type="button" className="btn-ghost min-h-11 px-2.5" aria-label={newerDay} onClick={() => move(-1)} disabled={index === 0}><ArrowLeft size={18} aria-hidden="true" className={flip} /></button>
            <p className="text-sm font-semibold tabular-nums text-accent" aria-live="polite">{dayIndex.replace("{index}",n(index+1)).replace("{count}",n(days.length))}</p>
            <button type="button" className="btn-ghost min-h-11 px-2.5" aria-label={olderDay} onClick={() => move(1)} disabled={index + 1 >= days.length}><ArrowRight size={18} aria-hidden="true" className={flip} /></button>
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
              if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.4) move((x < 0 ? 1 : -1)*(direction==="rtl"?-1:1));
            }}
          >
            <h3 className="mb-2 font-semibold" aria-live="polite">{dayLabel(day[0])}</h3>
            {totals && <p className="mb-3 text-xs text-muted">
              {tally}: {done} {n(totals.done)} · {pending} {n(totals.pending)} · {rejected} {n(totals.rejected)} · {open} {n(totals.open)} · <strong className="text-accent">{n(totals.xp)} {total}</strong>
            </p>}
            <ul className="grid gap-1.5 text-sm">
              {day[1].map(mission => {
                const complete=mission.status==="done"||mission.status==="approved";
                const label=complete?("+"+n(mission.xp)+" "+total):mission.status==="pending"?pending:mission.status==="rejected"?rejected:open;
                return <li key={mission.id} className="flex justify-between gap-2"><span className="min-w-0 break-words" dir="auto">{mission.title}</span><span className={complete?"shrink-0 text-accent":"break-words text-end text-muted"}>{label}</span></li>;
              })}
            </ul>
          </div>
        </div>
      ) : available.days.length > 0 ? (
        <EmptyState icon={History} title={noMatchTitle} text={noMatchHelp} />
      ) : <EmptyState icon={History} title={emptyTitle} text={emptyHelp} />}
    </section>
  );
}
