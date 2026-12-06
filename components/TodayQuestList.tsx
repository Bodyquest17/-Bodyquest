"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleCheck, Layers3 } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { MissionCard, type Mission } from "@/components/MissionCard";
import {useBodyQuestLocale} from "@/lib/use-bodyquest-locale";
import {TODAY_QUEST_COPY} from "@/lib/today-quest-locale";
import { filterTodayQuests, questFilters, todayQuestCounts, type QuestFilter } from "@/lib/todayQuests.mjs";

const PAGE_SIZE = 3;
const filterIds=Object.keys(questFilters) as QuestFilter[];

export function TodayQuestList({ missions, state, busy, onComplete, onRetry }: {
  missions: Mission[]; state: "loading" | "ready" | "unavailable"; busy: string | null;
  onComplete: (id:string)=>void; onRetry:()=>void;
}) {
  const {language,direction}=useBodyQuestLocale();
  const [title,badges,loading,error,retry,completed,filterLabel,listLabel,more,noTasks,noOpen,noPending,noDone,empty,all,open,pending,done]=TODAY_QUEST_COPY[language];
  const emptyLabel={all:noTasks,open:noOpen,pending:noPending,done:noDone};
  const localizedFilters={all,open,pending,done};
  const numbers=new Intl.NumberFormat(language==="ar"?"ar-u-nu-arab":language);
  const [picked,setPicked]=useState<QuestFilter | null>(null);
  const [limit,setLimit]=useState(PAGE_SIZE);
  const counts=todayQuestCounts(missions);
  const current=picked ?? (counts.open>0 ? "open" : "all");
  const visible=filterTodayQuests(missions,current);
  const percent=counts.all ? Math.round(counts.done / counts.all * 100) : 0;

  const countText=completed.replace("{done}",numbers.format(counts.done)).replace("{all}",numbers.format(counts.all));

  return <section aria-labelledby="today-quests" lang={language} dir={direction} className="space-y-3" data-bodyquest-daily-quest-locale>
    <div className="flex flex-wrap items-center justify-between gap-x-2">
      <h2 id="today-quests" className="font-display text-2xl font-semibold">{title}</h2>
      <Link href="/fortschritt#xp-meilensteine" className="inline-flex min-h-11 items-center px-2 text-sm text-accent underline underline-offset-4">{badges}</Link>
    </div>
    {state==="loading" && <p role="status" className="card text-sm text-muted">{loading}</p>}
    {state==="unavailable" && <div className="card space-y-3">
      <p className="text-sm text-muted">{error}</p>
      <button type="button" className="btn-ghost px-3 text-sm" onClick={onRetry}>{retry}</button>
    </div>}
    {state==="ready" && (counts.all ? <>
      <div className="card space-y-2">
        <p className="flex items-center gap-2 text-sm text-muted"><CircleCheck size={18} aria-hidden="true" className="text-accent" />
          <span className="font-semibold text-paper">{countText}</span>
        </p>
        <div role="progressbar" aria-label={title} aria-valuenow={percent} aria-valuetext={countText}
          className="h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-accent" style={{width:`${percent}%`}} />
        </div>
      </div>
      <div role="group" aria-label={filterLabel} className="grid grid-cols-2 gap-2 min-[450px]:grid-cols-4">
        {filterIds.map(filter => <button key={filter} type="button" className={`${current===filter?"btn-primary":"btn-ghost"} px-1.5 text-xs`}
          aria-pressed={current===filter} onClick={()=>{setPicked(filter);setLimit(PAGE_SIZE);}}>
          {localizedFilters[filter]} <span className="tabular-nums">{numbers.format(counts[filter])}</span>
        </button>)}
      </div>
      {visible.length ? <>
        <ul className="grid gap-3" aria-label={listLabel}>
          {visible.slice(0,limit).map(m => <MissionCard key={m.id} m={m} busy={busy===m.id} onComplete={onComplete} />)}
        </ul>
        {limit<visible.length && <button type="button" className="btn-ghost w-full text-sm" onClick={()=>setLimit(n=>n+PAGE_SIZE)}>{more}</button>}
      </> : <p role="status" className="card text-sm text-muted">{emptyLabel[current]}</p>}
    </> : <EmptyState icon={Layers3} title={noTasks} text={empty} />)}
  </section>;
}
