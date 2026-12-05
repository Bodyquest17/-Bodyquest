"use client";
import {useEffect, useState} from "react";
import {getSupabase} from "@/lib/supabase";
import {arenaWeekDays, arenaWeekStart, summarizeArenaHistory, type ArenaHistoryEntry} from "@/lib/arenaHistory.mjs";

const WEEK_LIMIT = 100;

type History = {status:"loading"|"error"} | {status:"ready"; entries:ArenaHistoryEntry[]; asOf:Date; truncated:boolean};
export function ArenaHistory({refresh,ownerId}:{refresh:number;ownerId:string}) {
  const [history,setHistory] = useState<History>({status:"loading"});
  const [retry,setRetry] = useState(0);
  const [week,setWeek] = useState(false);
  useEffect(() => {
    let current=true;
    setHistory({status:"loading"});
    void (async () => {
      try {
        const asOf = new Date();
        const query = getSupabase().from("arena_sessions")
          .select("id,completed_at,exercise_count,xp_awarded").eq("user_id",ownerId).order("completed_at",{ascending:false}).order("id",{ascending:false});
        const {data,error} = week
          ? await query.gte("completed_at", arenaWeekStart(asOf).toISOString()).lte("completed_at", asOf.toISOString()).limit(WEEK_LIMIT + 1)
          : await query.limit(10);
        if (!current) return;
        setHistory(error ? {status:"error"} : {status:"ready",entries:(data ?? []).slice(0, week ? WEEK_LIMIT : 10),asOf,truncated:week&&(data?.length ?? 0)>WEEK_LIMIT});
      } catch {
        if (current) setHistory({status:"error"});
      }
    })();
    return () => {current=false;};
  },[refresh,retry,week,ownerId]);
  const summary=history.status==="ready" ? summarizeArenaHistory(history.entries,week,history.asOf) : null;
  const calendar=week&&history.status==="ready" ? arenaWeekDays(history.entries,history.asOf) : null;

  return <section id="arena-workout-history" tabIndex={-1} aria-labelledby="arena-workout-history-title" className="card scroll-m-4 space-y-3">
    <h2 id="arena-workout-history-title" className="font-semibold">Deine letzten Workouts</h2>
    <div role="group" aria-label="Zeitraum im Trainingsverlauf" className="flex flex-wrap gap-2">
      <button type="button" className={week?"btn-ghost":"btn-primary"} aria-pressed={!week} onClick={()=>{if(week){setHistory({status:"loading"});setWeek(false);}}}>Letzte 10</button>
      <button type="button" className={week?"btn-primary":"btn-ghost"} aria-pressed={week} onClick={()=>{if(!week){setHistory({status:"loading"});setWeek(true);}}}>7 Tage</button>
    </div>
    {history.status==="loading"&&<p role="status" className="text-sm text-muted">Verlauf wird geladen …</p>}
    {history.status==="error"&&<div className="space-y-2">
      <p role="status" className="text-sm text-muted">Der Trainingsverlauf konnte nicht geladen werden.</p>
      <button type="button" className="btn-ghost" onClick={()=>setRetry(n=>n+1)}>Erneut laden</button>
    </div>}
    {history.status==="ready"&&summary&&<>
      {history.truncated&&<p className="text-xs text-muted">Die Wochenzahlen berücksichtigen höchstens die 100 neuesten Workouts.</p>}
      <p role="status" className="text-sm font-semibold text-accent">{summary.entries.length} {summary.entries.length===1?"Workout":"Workouts"} · {summary.exercises} Übungen · {summary.xp} Arena-XP</p>
      {calendar&&<ol aria-label="Gespeicherte Workouts pro Tag" className="grid grid-cols-7 gap-1">
        {calendar.map(({date,workouts,today})=><li key={date.getTime()} aria-current={today?"date":undefined}
          className={`min-w-0 rounded-lg border px-0.5 py-2 text-center ${today?"border-accent":"border-white/10"}`}>
          <span className="sr-only">{date.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long"})}: {workouts} {workouts===1?"Workout":"Workouts"}</span>
          <span aria-hidden="true" className="block text-[0.6875rem] text-muted">{date.toLocaleDateString("de-DE",{weekday:"short"}).replace(/\.$/,"")}</span>
          <span aria-hidden="true" className={`mt-1 block text-sm font-semibold ${workouts?"text-accent":"text-muted"}`}>{workouts}</span>
        </li>)}
      </ol>}
      {week&&summary.entries.length>10&&<p className="text-xs text-muted">Liste: die 10 neuesten Workouts der letzten 7 Tage.</p>}
      {!summary.entries.length ? <p className="text-sm text-muted">In diesem Zeitraum ist kein Workout in der Liste.</p> :
        <ul className="space-y-2">{summary.entries.slice(0,10).map(entry=><li key={entry.id} className="flex flex-wrap justify-between gap-2 text-sm">
          <span><time dateTime={entry.completed_at}>{new Date(entry.completed_at).toLocaleDateString("de-DE")}</time> · {entry.exercise_count} Übungen</span>
          <span className="text-accent">+{entry.xp_awarded} XP</span>
        </li>)}</ul>}
    </>}
  </section>;
}
