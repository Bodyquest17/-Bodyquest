"use client";
import {useEffect,useState} from "react";
import {Bell} from "lucide-react";
import {useBodyQuestLocale} from "@/lib/use-bodyquest-locale";
import {QUEST_REMINDER_COPY} from "@/lib/quest-reminder-locale";
import {isReminderTime} from "@/lib/hydrationReminder.mjs";
import {
  getDueQuestReminder,questReminderKey,readQuestReminder,
  type QuestReminderSettings,type ReminderMission,type ReminderLoadState,type WeeklyQuestNotice,
} from "@/lib/questReminder.mjs";

export function QuestReminder({owner,state,missions,weekly}:{
  owner:string;state:ReminderLoadState;missions:readonly ReminderMission[];weekly?:WeeklyQuestNotice|null;
}){
  const {language,direction}=useBodyQuestLocale();
  const [region,one,count,weeklyLabel,dailyLink,weeklyLink,dismiss,settingsLabel,clock,dailyLabel,weeklyOption,deviceTime,inputTime,save,notice,stored,disabled,invalidTime,error,dismissed]=QUEST_REMINDER_COPY[language];
  const number=new Intl.NumberFormat(language==="ar"?"ar-u-nu-arab":language);
  const key=questReminderKey(owner);
  const [saved,setSaved]=useState<{key:string;settings:QuestReminderSettings}|null>(null);
  const [now,setNow]=useState<Date|null>(null);
  const [time,setTime]=useState("18:00");
  const [enabled,setEnabled]=useState(false);
  const [weeklyEnabled,setWeeklyEnabled]=useState(false);
  const [message,setMessage]=useState<"saved"|"disabled"|"invalid"|"error"|"dismissed"|null>(null);
  const messages={saved:stored,disabled,invalid:invalidTime,error,dismissed};
  useEffect(()=>{
    if(!key)return;
    const updateTime=()=>setNow(new Date());
    const apply=(raw:string|null)=>{
      const settings=readQuestReminder(raw);
      setSaved({key,settings});
      setTime(settings.time);
      setEnabled(settings.enabled);
      setWeeklyEnabled(settings.weeklyEnabled);
    };
    try {apply(localStorage.getItem(key));}
    catch {apply(null);}
    function storageChanged(event:StorageEvent){
      if(event.key===key || event.key===null) apply(event.newValue);
    }
    function onVisibility(){if(document.visibilityState==="visible")updateTime();}
    updateTime();
    const timer=window.setInterval(updateTime,20_000);
    window.addEventListener("focus",updateTime);
    window.addEventListener("storage",storageChanged);
    document.addEventListener("visibilitychange",onVisibility);
    return ()=>{
      window.clearInterval(timer);
      window.removeEventListener("focus",updateTime);
      window.removeEventListener("storage",storageChanged);
      document.removeEventListener("visibilitychange",onVisibility);
    };
  },[key]);

  if(!key||saved?.key!==key)return null;
  const settings=saved.settings;
  const due=now?getDueQuestReminder(settings,now,state,missions,weekly?.owner===owner?weekly:null):null;
  function persist(settings:QuestReminderSettings,success:"saved"|"disabled"|"dismissed"){
    if(!key)return;
    try{
      localStorage.setItem(key,JSON.stringify(settings));
      setSaved({key,settings});
      setMessage(success);
    }catch{setMessage("error");}
  }

  return <section id="quest-reminder" className="mb-3 grid gap-2" lang={language} dir={direction} aria-label={region}>
    {due&&<div className="grid gap-2 rounded-xl border border-accent/35 bg-accent/5 p-3">
      <div className="flex items-start gap-2 text-sm" role="status">
        <Bell size={17} className="mt-0.5 shrink-0 text-accent" aria-hidden="true"/>
        <div className="min-w-0">
          {due.count>0&&<p><strong>{due.count===1?one:count.replace("{count}",number.format(due.count))}</strong></p>}
          {due.weeklyTitle&&<p className="break-words"><strong>{weeklyLabel} </strong><bdi lang="de">{due.weeklyTitle}</bdi></p>}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        {due.count>0&&<a className="btn-primary min-h-11 px-2.5" href="#today-quests">{dailyLink}</a>}
        {due.weeklyTitle&&<a className="btn-ghost min-h-11 px-2.5" href="#featured-weekly-quest">{weeklyLink}</a>}
        <button type="button" className="btn-ghost min-h-11 px-2.5"
          onClick={()=>persist({...settings,dismissedDay:due.day},"dismissed")}>{dismiss}</button>
      </div>
    </div>}
    <details className="rounded-xl border border-accent/20 p-3">
      <summary className="min-h-8 cursor-pointer text-sm font-semibold">{settingsLabel} {(settings.enabled||settings.weeklyEnabled)&&<span className="ms-1 text-xs text-accent">· {clock.replace("{time}",settings.time)}</span>}</summary>
      <form className="mt-2 grid gap-2" onSubmit={event=>{
        event.preventDefault();
        if((enabled||weeklyEnabled)&&!isReminderTime(time)){setMessage("invalid");return;}
        const validTime=isReminderTime(time)?time:settings.time;
        setTime(validTime);
        persist({enabled,weeklyEnabled,time:validTime,dismissedDay:settings.dismissedDay},(enabled||weeklyEnabled)?"saved":"disabled");
      }}>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={enabled} onChange={event=>setEnabled(event.target.checked)} />
          {dailyLabel}
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={weeklyEnabled} onChange={event=>setWeeklyEnabled(event.target.checked)} />
          {weeklyOption}
        </label>
        <label className="grid gap-1 text-xs text-muted">
          {deviceTime}
          <input type="time" aria-label={inputTime} required={enabled||weeklyEnabled} disabled={!enabled&&!weeklyEnabled}
            value={time} onChange={event=>setTime(event.target.value)} className="field min-h-11 w-full min-w-0" />
        </label>
        <button type="submit" className="btn-ghost min-h-11 justify-self-start px-2.5 text-sm">{save}</button>
        <p className="text-xs text-muted">{notice}</p>
      </form>
    </details>
    {message&&<p className="text-xs text-muted" role="status">{messages[message]}</p>}
  </section>;
}
