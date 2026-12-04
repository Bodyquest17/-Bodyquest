"use client";
import {useEffect, useState} from "react";
import {getSupabase} from "@/lib/supabase";
import {summarizeArenaHistory, type ArenaHistoryEntry} from "@/lib/arenaHistory.mjs";

type History = {status:"loading"|"error"} | {status:"ready"; entries:ArenaHistoryEntry[]};
export function ArenaHistory({refresh}:{refresh:number}) {
  const [history,setHistory] = useState<History>({status:"loading"});
  const [retry,setRetry] = useState(0);
  const [week,setWeek] = useState(false);
  useEffect(() => {
    let current=true;
    setHistory({status:"loading"});
    void (async () => {
      try {
        const {data,error} = await getSupabase().from("arena_sessions")
          .select("id,completed_at,exercise_count,xp_awarded").order("completed_at",{ascending:false}).limit(10);
        if (!current) return;
        setHistory(error ? {status:"error"} : {status:"ready",entries:data ?? []});
      } catch {
        if (current) setHistory({status:"error"});
      }
    })();
    return () => {current=false;};
  },[refresh,retry]);
  const summary=history.status==="ready" ? summarizeArenaHistory(history.entries,week) : null;

  return <section id="arena-workout-history" tabIndex={-1} aria-labelledby="arena-workout-history-title" className="card scroll-m-4 space-y-3">
    <h2 id="arena-workout-history-title" className="font-semibold">Deine letzten Workouts</h2>
    {history.status==="loading"&&<p role="status" className="text-sm text-muted">Verlauf wird geladen …</p>}
    {history.status==="error"&&<div className="space-y-2">
      <p role="status" className="text-sm text-muted">Der Trainingsverlauf konnte nicht geladen werden.</p>
      <button type="button" className="btn-ghost" onClick={()=>setRetry(n=>n+1)}>Erneut laden</button>
    </div>}
    {history.status==="ready"&&!history.entries.length&&<p className="text-sm text-muted">Noch kein Workout gespeichert.</p>}
    {history.status==="ready"&&history.entries.length>0&&summary&&<>
      <div role="group" aria-label="Zeitraum im Trainingsverlauf" className="flex flex-wrap gap-2">
        <button type="button" className={week?"btn-ghost":"btn-primary"} aria-pressed={!week} onClick={()=>setWeek(false)}>Letzte 10</button>
        <button type="button" className={week?"btn-primary":"btn-ghost"} aria-pressed={week} onClick={()=>setWeek(true)}>7 Tage</button>
      </div>
      <p className="text-xs text-muted">Basis sind deine bis zu 10 zuletzt gespeicherten Workouts.</p>
      <p role="status" className="text-sm font-semibold text-accent">{summary.entries.length} {summary.entries.length===1?"Workout":"Workouts"} · {summary.exercises} Übungen · {summary.xp} Arena-XP</p>
      {!summary.entries.length ? <p className="text-sm text-muted">In diesem Zeitraum ist kein Workout in der Liste.</p> :
        <ul className="space-y-2">{summary.entries.map(entry=><li key={entry.id} className="flex flex-wrap justify-between gap-2 text-sm">
          <span><time dateTime={entry.completed_at}>{new Date(entry.completed_at).toLocaleDateString("de-DE")}</time> · {entry.exercise_count} Übungen</span>
          <span className="text-accent">+{entry.xp_awarded} XP</span>
        </li>)}</ul>}
    </>}
  </section>;
}
