"use client";
import {useEffect,useState} from "react";
import {Bell} from "lucide-react";
import {isReminderTime} from "@/lib/hydrationReminder.mjs";
import {
  getDueQuestReminder,questReminderKey,readQuestReminder,
  type QuestReminderSettings,type ReminderMission,type ReminderLoadState,type WeeklyQuestNotice,
} from "@/lib/questReminder.mjs";

export function QuestReminder({owner,state,missions,weekly}:{
  owner:string;state:ReminderLoadState;missions:readonly ReminderMission[];weekly?:WeeklyQuestNotice|null;
}){
  const key=questReminderKey(owner);
  const [saved,setSaved]=useState<{key:string;settings:QuestReminderSettings}|null>(null);
  const [now,setNow]=useState<Date|null>(null);
  const [time,setTime]=useState("18:00");
  const [enabled,setEnabled]=useState(false);
  const [weeklyEnabled,setWeeklyEnabled]=useState(false);
  const [message,setMessage]=useState("");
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
  function persist(settings:QuestReminderSettings,success:string){
    if(!key)return;
    try{
      localStorage.setItem(key,JSON.stringify(settings));
      setSaved({key,settings});
      setMessage(success);
    }catch{setMessage("Dieser Browser konnte die Einstellung nicht speichern.");}
  }

  return <section id="quest-reminder" className="mb-3 grid gap-2" aria-label="Quest-Erinnerung">
    {due&&<div className="grid gap-2 rounded-xl border border-accent/35 bg-accent/5 p-3">
      <div className="flex items-start gap-2 text-sm" role="status">
        <Bell size={17} className="mt-0.5 shrink-0 text-accent" aria-hidden="true"/>
        <div className="min-w-0">
          {due.count>0&&<p><strong>{due.count===1?"Heute ist noch eine Quest offen.":`Heute sind noch ${due.count} Quests offen.`}</strong></p>}
          {due.weeklyTitle&&<p className="break-words"><strong>Wochenquest: </strong>{due.weeklyTitle}</p>}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        {due.count>0&&<a className="btn-primary min-h-11 px-2.5" href="#today-quests">Zu den Tagesquests</a>}
        {due.weeklyTitle&&<a className="btn-ghost min-h-11 px-2.5" href="#featured-weekly-quest">Zur Wochenquest</a>}
        <button type="button" className="btn-ghost min-h-11 px-2.5"
          onClick={()=>persist({...settings,dismissedDay:due.day},"Für heute ausgeblendet.")}>Für heute ausblenden</button>
      </div>
    </div>}
    <details className="rounded-xl border border-accent/20 p-3">
      <summary className="min-h-8 cursor-pointer text-sm font-semibold">Quest-Erinnerung einrichten {(settings.enabled||settings.weeklyEnabled)&&<span className="ml-1 text-xs text-accent">· {settings.time} Uhr</span>}</summary>
      <form className="mt-2 grid gap-2" onSubmit={event=>{
        event.preventDefault();
        if((enabled||weeklyEnabled)&&!isReminderTime(time)){setMessage("Bitte gib eine gültige Uhrzeit ein.");return;}
        const validTime=isReminderTime(time)?time:settings.time;
        setTime(validTime);
        persist({enabled,weeklyEnabled,time:validTime,dismissedDay:settings.dismissedDay},(enabled||weeklyEnabled)?"Quest-Erinnerung gespeichert.":"Quest-Erinnerung ausgeschaltet.");
      }}>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={enabled} onChange={event=>setEnabled(event.target.checked)} />
          An offene Tagesquests erinnern
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" checked={weeklyEnabled} onChange={event=>setWeeklyEnabled(event.target.checked)} />
          An die offene Wochenquest erinnern
        </label>
        <label className="grid gap-1 text-xs text-muted">
          Uhrzeit auf diesem Gerät
          <input type="time" aria-label="Erinnerungszeit" required={enabled||weeklyEnabled} disabled={!enabled&&!weeklyEnabled}
            value={time} onChange={event=>setTime(event.target.value)} className="field min-h-11 w-full min-w-0" />
        </label>
        <button type="submit" className="btn-ghost min-h-11 justify-self-start px-2.5 text-sm">Erinnerung speichern</button>
        <p className="text-xs text-muted">Nur hier unter Quests und nur für dieses Konto in diesem Browser. Keine Push-Nachricht bei geschlossener App.</p>
      </form>
    </details>
    {message&&<p className="text-xs text-muted" role="status">{message}</p>}
  </section>;
}
