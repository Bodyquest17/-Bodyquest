"use client";
import {useEffect,useState} from "react";
import {Flag,CheckCircle2} from "lucide-react";
import {getFeaturedWeeklyQuest,mayCheckFeaturedQuest,sanitizeFeaturedQuestProgress} from "@/lib/featuredWeeklyQuest.mjs";
import type {WeekSlot} from "@/lib/weeklyQuestPlan.mjs";
import type {WeeklyQuestNotice} from "@/lib/questReminder.mjs";
import type {Readiness} from "@/lib/adaptiveQuests.mjs";

type Profile={id:string;goal_primary?:string|null;limitations?:string|null;level?:number|null};
type Progress={id:string;days:string[]};
function short(date:string){
  return new Intl.DateTimeFormat("de-DE",{day:"2-digit",month:"2-digit",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z"));
}
export function FeaturedWeeklyQuest({profile,week,day,readiness,onReminderChange}:{profile:Profile;week?:WeekSlot[];day:string;readiness?:Readiness;onReminderChange?:(notice:WeeklyQuestNotice|null)=>void}){
  const key=`bodyquest-weekly-focus:${profile.id}`;
  const quest=getFeaturedWeeklyQuest(profile,week,day);
  const [local,setLocal]=useState<{key:string;value:Progress|null}|null>(null);
  const [status,setStatus]=useState("");
  useEffect(()=>{
    function read(){
      try { setLocal({key,value:JSON.parse(localStorage.getItem(key)||"null")}); }
      catch { setLocal({key,value:null}); }
    }
    function sync(event:StorageEvent){ if(event.key===key||event.key===null) read(); }
    read();
    window.addEventListener("storage",sync);
    return ()=>window.removeEventListener("storage",sync);
  },[key]);
  const days=sanitizeFeaturedQuestProgress(local?.key===key?local.value:null,quest,day);
  const todayDone=days.includes(day);
  const complete=Boolean(quest&&days.length>=quest.target);
  const actionable=mayCheckFeaturedQuest(quest,readiness);
  const weeklyTitle=quest&&local?.key===key&&!todayDone&&!complete&&actionable?quest.title:"";
  useEffect(()=>{
    onReminderChange?.(weeklyTitle?{owner:profile.id,day,title:weeklyTitle}:null);
  },[onReminderChange,profile.id,day,weeklyTitle]);
  if(!quest) return null;
  const count=Math.min(days.length,quest.target);

  function toggle(){
    if(!quest||local?.key!==key||(!todayDone&&(!actionable||complete))) return;
    const value={id:quest.id,days:todayDone?days.filter(done=>done!==day):[...days,day]};
    try{
      localStorage.setItem(key,JSON.stringify(value));setLocal({key,value});
      setStatus(todayDone?"Heutiges Häkchen entfernt.":"Heute abgehakt.");
    }catch{setStatus("Der Fortschritt konnte in diesem Browser nicht gespeichert werden.");}
  }

  return <section className="grid gap-2 rounded-xl border border-accent/35 bg-accent/5 p-3" aria-labelledby="featured-weekly-quest">
    <div className="flex flex-wrap items-center justify-between gap-1">
      <h3 id="featured-weekly-quest" className="scroll-m-3 flex items-center gap-1.5 font-semibold text-accent"><Flag size={17} aria-hidden="true"/> Quest der Woche</h3>
      <span className="text-xs text-muted">{short(quest.start)} bis {short(quest.end)}</span>
    </div>
    <p className="font-semibold">{quest.title}</p>
    <p className="text-sm break-words">{quest.detail}</p>
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
      <span className="rounded-full bg-white/10 px-2 py-1">Level {quest.level}</span>
      <span aria-live="polite" className="flex items-center gap-1 text-accent">{complete&&<CheckCircle2 aria-hidden="true" size={14}/>}
        {complete?"Geschafft · ":""}{count} von {quest.target} Tagen
      </span>
    </div>
    <progress className="h-2 w-full accent-[#c8a651]" value={count} max={quest.target} aria-label="Fortschritt der Quest der Woche"/>
    {!actionable&&!todayDone&&!complete&&<p className="text-xs text-muted">Heute steht dafür keine passende Einheit an. Dein Ruhetag bleibt frei.</p>}
    {(todayDone||actionable&&!complete)&& <button type="button" className="btn-ghost min-h-11 justify-self-start px-3 text-sm"
      disabled={local?.key!==key} aria-pressed={todayDone} onClick={toggle}>{todayDone?"Häkchen zurücknehmen":"Heute abhaken"}</button>}
    {status&&<p role="status" className="text-xs text-muted">{status}</p>}
    <p className="text-xs text-muted">Ein Häkchen pro Tag. Nur in diesem Browser, ohne XP oder Nachweis.</p>
  </section>;
}
