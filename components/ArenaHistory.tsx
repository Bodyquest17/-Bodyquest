"use client";
import {useEffect, useState} from "react";
import {arenaHistoryCopy} from "@/lib/arena-history-copy";
import {useBodyQuestLocale} from "@/lib/use-bodyquest-locale";
import {localizeBodyQuestText} from "@/lib/bodyquest-locale-format";
import type {HomeLanguage} from "@/lib/home-locale";
import {getSupabase} from "@/lib/supabase";
import {summarizeArenaHistory, type ArenaHistoryEntry} from "@/lib/arenaHistory.mjs";
import {ownArenaHistoryDetails,type ArenaSetDetails} from "@/lib/arena-completion-v2.mjs";
import {arenaWorkoutExercises as starterExercises} from "@/lib/arenaWorkoutExercises";

type HistoryRow=ArenaHistoryEntry&{user_id?:string;set_details?:unknown};
function readHistoryRows(data:unknown,ownerId:string):HistoryRow[]{
  if(!Array.isArray(data))return [];
  return data.filter((entry):entry is HistoryRow=>Boolean(entry)&&typeof entry==="object"&&entry.user_id===ownerId&&
    typeof entry.id==="string"&&typeof entry.completed_at==="string"&&
    Number.isInteger(entry.exercise_count)&&entry.exercise_count>=0&&Number.isInteger(entry.xp_awarded)&&entry.xp_awarded>=0);
}
const displayExercise=(slug:string)=>starterExercises.find(exercise=>exercise.slug===slug)?.name??slug;
function PreviousSetDetails({details,language}:{details:ArenaSetDetails;language:HomeLanguage}){
  const number=new Intl.NumberFormat(language);
  const copy=arenaHistoryCopy[language];
  const count=(text:string,n:number)=>localizeBodyQuestText(language,text,{count:n});
  return <details className="w-full rounded-lg border border-accent/20 p-2" data-arena-owner-set-details>
    <summary className="min-h-11 cursor-pointer content-center font-semibold">{copy[13]}</summary>
    <ul className="space-y-2">{details.map(exercise=><li key={exercise.slug} className="grid gap-1">
      <strong lang="de">{displayExercise(exercise.slug)}</strong>
      <ol className="list-decimal space-y-0.5 ps-5 text-muted">
        {exercise.sets.map((set,index)=>{
          const values=[set.reps===undefined?null:count(copy[16],set.reps),
            set.weight_kg===undefined?null:`${number.format(set.weight_kg)} kg`,
            set.seconds===undefined?null:count(copy[17],set.seconds)].filter(Boolean);
          return <li key={index}>{values.length?values.join(" · "):copy[15]}</li>;
        })}
      </ol>
    </li>)}</ul>
  </details>;
}

type History = {status:"loading"|"error"} | {status:"ready"; entries:HistoryRow[];detailsAvailable:boolean};
export function ArenaHistory({refresh,ownerId,withSetDetails=false}:{refresh:number;ownerId:string;withSetDetails?:boolean}) {
  const {language,direction}=useBodyQuestLocale();
  const [heading,loadingLabel,errorLabel,retryLabel,empty,period,lastTen,sevenDays,basis,total,emptyPeriod,exerciseCount,xpLabel,,setsMissing]=arenaHistoryCopy[language];
  const translate=(text:string,values:Record<string,number>)=>localizeBodyQuestText(language,text,values);
  const date=new Intl.DateTimeFormat(language, {year:"numeric",month:"numeric",day:"numeric"});
  const [history,setHistory] = useState<History>({status:"loading"});
  const [retry,setRetry] = useState(0);
  const [week,setWeek] = useState(false);
  useEffect(() => {
    let current=true;
    setHistory({status:"loading"});
    void (async () => {
      try {
        const sb=getSupabase();
        async function rows(details:boolean){
          return await sb.from("arena_sessions").select(details
            ?"id,completed_at,exercise_count,xp_awarded,user_id,set_details"
            :"id,completed_at,exercise_count,xp_awarded,user_id")
            .eq("user_id",ownerId).order("completed_at",{ascending:false}).limit(10);
        }
        let result=await rows(withSetDetails);
        let detailsAvailable=withSetDetails;
        if(withSetDetails&&result.error&&(result.error.code==="42703"||result.error.code==="PGRST204")){
          result=await rows(false);
          detailsAvailable=false;
        }
        if (!current) return;
        if(result.error){setHistory({status:"error"});return;}
        setHistory({status:"ready",entries:readHistoryRows(result.data,ownerId),detailsAvailable});
      } catch {
        if (current) setHistory({status:"error"});
      }
    })();
    return () => {current=false;};
  },[refresh,retry,ownerId,withSetDetails]);
  const summary=history.status==="ready" ? summarizeArenaHistory(history.entries,week) : null;
  const rawRows=history.status==="ready"?new Map(history.entries.map(row=>[row.id,row])):null;

  return <section lang={language} dir={direction} id="arena-workout-history" tabIndex={-1} aria-labelledby="arena-workout-history-title" className="card scroll-m-4 space-y-3">
    <h2 id="arena-workout-history-title" className="font-semibold">{heading}</h2>
    {history.status==="loading"&&<p role="status" className="text-sm text-muted">{loadingLabel}</p>}
    {history.status==="error"&&<div className="space-y-2">
      <p role="status" className="text-sm text-muted">{errorLabel}</p>
      <button type="button" className="btn-ghost" onClick={()=>setRetry(n=>n+1)}>{retryLabel}</button>
    </div>}
    {history.status==="ready"&&!history.entries.length&&<p className="text-sm text-muted">{empty}</p>}
    {history.status==="ready"&&history.entries.length>0&&summary&&<>
      <div role="group" aria-label={period} className="flex flex-wrap gap-2">
        <button type="button" className={week?"btn-ghost":"btn-primary"} aria-pressed={!week} onClick={()=>setWeek(false)}>{lastTen}</button>
        <button type="button" className={week?"btn-primary":"btn-ghost"} aria-pressed={week} onClick={()=>setWeek(true)}>{sevenDays}</button>
      </div>
      <p className="text-xs text-muted">{basis}</p>
      <p role="status" className="text-sm font-semibold text-accent">{translate(total,{workouts:summary.entries.length,exercises:summary.exercises,xp:summary.xp})}</p>
      {!summary.entries.length ? <p className="text-sm text-muted">{emptyPeriod}</p> :
        <ul className="space-y-2">{summary.entries.map(entry=><li key={entry.id} className="flex flex-wrap justify-between gap-2 text-sm">
          <span><time dateTime={entry.completed_at}>{date.format(new Date(entry.completed_at))}</time> · {translate(exerciseCount,{count:entry.exercise_count})}</span>
          {entry.xp_awarded>0&&<span className="text-accent">{translate(xpLabel,{xp:entry.xp_awarded})}</span>}
          {withSetDetails&&history.detailsAvailable&&(()=>{
            const details=ownArenaHistoryDetails(rawRows?.get(entry.id),ownerId);
            return details?<PreviousSetDetails details={details} language={language}/>:<p className="w-full text-xs text-muted">{setsMissing}</p>;
          })()}
        </li>)}</ul>}
    </>}
  </section>;
}
