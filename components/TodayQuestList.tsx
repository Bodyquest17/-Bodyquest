"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleCheck, Layers3 } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { MissionCard, type Mission } from "@/components/MissionCard";
import { filterTodayQuests, questFilters, todayQuestCounts, type QuestFilter } from "@/lib/todayQuests.mjs";

const PAGE_SIZE = 3;
const emptyLabel: Record<QuestFilter,string> = {
  all:"Heute keine Aufgaben",
  open:"Keine offenen Aufgaben",
  pending:"Keine Nachweise in Prüfung",
  done:"Noch keine Aufgaben erledigt",
};

export function TodayQuestList({ missions, state, busy, onComplete, onRetry }: {
  missions: Mission[]; state: "loading" | "ready" | "unavailable"; busy: string | null;
  onComplete: (id:string)=>void; onRetry:()=>void;
}) {
  const [picked,setPicked]=useState<QuestFilter | null>(null);
  const [limit,setLimit]=useState(PAGE_SIZE);
  const counts=todayQuestCounts(missions);
  const current=picked ?? (counts.open>0 ? "open" : "all");
  const visible=filterTodayQuests(missions,current);
  const percent=counts.all ? Math.round(counts.done / counts.all * 100) : 0;

  return <section aria-labelledby="today-quests" className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-x-2">
      <h2 id="today-quests" className="font-display text-2xl font-semibold">Deine Tagesquests</h2>
      <Link href="/fortschritt#xp-meilensteine" className="inline-flex min-h-11 items-center px-2 text-sm text-accent underline underline-offset-4">XP &amp; Abzeichen</Link>
    </div>
    {state==="loading" && <p role="status" className="card text-sm text-muted">Heutige Aufgaben werden geladen …</p>}
    {state==="unavailable" && <div className="card space-y-3">
      <p className="text-sm text-muted">Die heutigen Aufgaben konnten nicht geladen werden.</p>
      <button type="button" className="btn-ghost px-3 text-sm" onClick={onRetry}>Erneut versuchen</button>
    </div>}
    {state==="ready" && (counts.all ? <>
      <div className="card space-y-2">
        <p className="flex items-center gap-2 text-sm text-muted"><CircleCheck size={18} aria-hidden="true" className="text-accent" />
          <span><strong className="text-paper">{counts.done} von {counts.all}</strong> erledigt</span>
        </p>
        <div role="progressbar" aria-label="Heutige Aufgaben erledigt" aria-valuenow={percent} aria-valuetext={`${counts.done} von ${counts.all} erledigt`}
          className="h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-accent" style={{width:`${percent}%`}} />
        </div>
      </div>
      <div role="group" aria-label="Aufgaben nach Status filtern" className="grid grid-cols-2 gap-2 min-[450px]:grid-cols-4">
        {(Object.keys(questFilters) as QuestFilter[]).map(filter => <button key={filter} type="button" className={`${current===filter?"btn-primary":"btn-ghost"} px-1.5 text-xs`}
          aria-pressed={current===filter} onClick={()=>{setPicked(filter);setLimit(PAGE_SIZE);}}>
          {questFilters[filter]} <span className="tabular-nums">{counts[filter]}</span>
        </button>)}
      </div>
      {visible.length ? <>
        <ul className="grid gap-3" aria-label="Gefilterte Tagesquests">
          {visible.slice(0,limit).map(m => <MissionCard key={m.id} m={m} busy={busy===m.id} onComplete={onComplete} />)}
        </ul>
        {limit<visible.length && <button type="button" className="btn-ghost w-full text-sm" onClick={()=>setLimit(n=>n+PAGE_SIZE)}>Weitere Aufgaben anzeigen</button>}
      </> : <p role="status" className="card text-sm text-muted">{emptyLabel[current]}</p>}
    </> : <EmptyState icon={Layers3} title="Heute keine Aufgaben" text="Sobald Tagesquests bereitstehen, findest du sie hier." />)}
  </section>;
}
