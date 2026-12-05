"use client";
import {useEffect,useState} from "react";
import {Flag,CheckCircle2} from "lucide-react";
import {getFeaturedWeeklyQuest,sanitizeFeaturedQuestProgress,weeklyQuestDates,weeklyQuestOptions,type WeeklyQuestOption} from "@/lib/featuredWeeklyQuest.mjs";
import {weekDays,type WeekSlot} from "@/lib/weeklyQuestPlan.mjs";
import type {WeeklyQuestNotice} from "@/lib/questReminder.mjs";
import type {Readiness} from "@/lib/adaptiveQuests.mjs";

type Profile={id:string;goal_primary?:string|null;limitations?:string|null;level?:number|null};
type Progress={id:string;days:string[];todayChoice?:{day:string;id:WeeklyQuestOption["id"]}};
function short(date:string){
  return new Intl.DateTimeFormat("de-DE",{day:"2-digit",month:"2-digit",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z"));
}
export function FeaturedWeeklyQuest({profile,week,day,readiness,onReminderChange}:{profile:Profile;week?:WeekSlot[];day:string;readiness?:Readiness;onReminderChange?:(notice:WeeklyQuestNotice|null)=>void}){
  const key=`bodyquest-weekly-focus:${profile.id}`;
  const quest=getFeaturedWeeklyQuest(profile,week,day);
  const scope=quest?`${quest.id}:${day}`:"";
  const [local,setLocal]=useState<{key:string;value:Progress|null}|null>(null);
  const [status,setStatus]=useState<{scope:string;text:string}|null>(null);
  const [choice,setChoice]=useState<{scope:string;id:WeeklyQuestOption["id"]}|null>(null);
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
  const stored=local?.key===key?local.value:null;
  const days=sanitizeFeaturedQuestProgress(stored,quest,day);
  const todayDone=days.includes(day);
  const complete=Boolean(quest&&days.length>=quest.target);
  const options=weeklyQuestOptions(quest,week,readiness);
  const preferred=choice?.scope===scope?choice?.id:readiness==="easy"?"prep":undefined;
  const selected=options.find(option=>option.id===preferred)??options[0];
  const actionable=options.some(option=>option.id==="main");
  const weeklyTitle=quest&&local?.key===key&&!todayDone&&!complete&&actionable?quest.title:"";
  useEffect(()=>{
    onReminderChange?.(weeklyTitle?{owner:profile.id,day,title:weeklyTitle}:null);
  },[onReminderChange,profile.id,day,weeklyTitle]);
  if(!quest) return null;
  const savedChoice=stored?.id===quest.id&&stored.todayChoice?.day===day?stored.todayChoice.id:undefined;
  const checkedLabel=savedChoice==="rest"?"Ruhetag":savedChoice==="prep"?"Vorbereitung":savedChoice==="main"?"Hauptaufgabe":null;
  const count=Math.min(days.length,quest.target);

  function toggle(){
    if(!quest||local?.key!==key||(!todayDone&&(!selected||complete))) return;
    try{
      const latest=JSON.parse(localStorage.getItem(key)||"null");
      const checked=sanitizeFeaturedQuestProgress(latest,quest,day);
      if(checked.includes(day)!==todayDone||(!todayDone&&checked.length>=quest.target)){
        setLocal({key,value:latest});return;
      }
      const value:Progress={id:quest.id,days:todayDone?checked.filter(done=>done!==day):[...checked,day],
        todayChoice:!todayDone&&selected?{day,id:selected.id}:undefined};
      localStorage.setItem(key,JSON.stringify(value));setLocal({key,value});
      setStatus({scope,text:todayDone?"Heutiges Häkchen entfernt.":"Heute abgehakt."});
    }catch{setStatus({scope,text:"Der Fortschritt konnte in diesem Browser nicht gespeichert werden."});}
  }

  return <section className="grid gap-2 rounded-xl border border-accent/35 bg-accent/5 p-3" aria-labelledby="featured-weekly-quest">
    <div className="flex flex-wrap items-center justify-between gap-1">
      <h3 id="featured-weekly-quest" className="scroll-m-3 flex items-center gap-1.5 font-semibold text-accent"><Flag size={17} aria-hidden="true"/> Quest der Woche</h3>
      <span className="text-xs text-muted">{short(quest.start)} bis {short(quest.end)}</span>
    </div>
    <p className="font-semibold">{quest.title}</p>
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
      <span className="rounded-full bg-white/10 px-2 py-1">Level {quest.level}</span>
      <span aria-live="polite" className="flex items-center gap-1 text-accent">{complete&&<CheckCircle2 aria-hidden="true" size={14}/>}
        {complete?"Geschafft · ":""}{count} von {quest.target} Tagen
      </span>
    </div>
    <progress className="h-2 w-full accent-[#c8a651]" value={count} max={quest.target} aria-label="Fortschritt der Quest der Woche"/>
    <ul className="grid grid-cols-7 gap-1" aria-label="Abgehakte Wochentage">
      {weeklyQuestDates(quest).map((date,i)=>{
        const checked=days.includes(date), current=day===date;
        return <li key={date} aria-current={current?"date":undefined} aria-label={`${weekDays[i].label}: ${checked?"abgehakt":date>day?"steht bevor":"offen"}`}
          className={`grid h-8 place-items-center rounded border text-xs ${checked?"border-accent bg-accent/20 text-accent":current?"border-accent/65 text-accent":"border-white/10 text-muted"}`}>
          <span aria-hidden="true" className="flex items-center gap-0.5">{weekDays[i].short}{checked&&<CheckCircle2 size={11}/>}</span>
        </li>;
      })}
    </ul>
    {!todayDone&&!complete&&selected&&<div className="grid gap-2 rounded-lg border border-accent/20 p-2.5">
      {options.length>1&&<div role="group" aria-label="Deine Aufgabe für heute" className="flex flex-wrap gap-1.5">
        {options.map(option=><button type="button" key={option.id} aria-pressed={option.id===selected.id}
          className={`${option.id===selected.id?"btn-primary":"btn-ghost"} min-h-11 px-2 text-xs`}
          onClick={()=>setChoice({scope,id:option.id})}>{option.label}</button>)}
      </div>}
      <div aria-live="polite">
        {selected.id!=="main"&&<p className="mb-1 text-sm font-semibold">{selected.title}</p>}
        <p className="break-words text-sm">{selected.detail}</p>
      </div>
    </div>}
    {todayDone&&checkedLabel&&<p className="text-sm">Heute abgehakt: {checkedLabel}.</p>}
    {(todayDone||!complete&&selected)&&<button type="button" className="btn-ghost min-h-11 justify-self-start px-3 text-sm"
      disabled={local?.key!==key} aria-pressed={todayDone} onClick={toggle}>{todayDone?"Häkchen zurücknehmen":"Heute abhaken"}</button>}
    {status?.scope===scope&&<p role="status" className="text-xs text-muted">{status.text}</p>}
    <p className="text-xs text-muted">Eine Aufgabe pro Tag zählt. Freiwillig, nur in diesem Browser, ohne XP oder Nachweis.</p>
  </section>;
}
