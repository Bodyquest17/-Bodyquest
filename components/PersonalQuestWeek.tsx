"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import {QuestWeekAgenda} from "@/components/QuestWeekAgenda";
import { FeaturedWeeklyQuest } from "@/components/FeaturedWeeklyQuest";
import type {WeeklyQuestNotice} from "@/lib/questReminder.mjs";
import { goalLabel } from "@/lib/goals";
import { questDay, type Readiness } from "@/lib/adaptiveQuests.mjs";
import { buildWeeklyQuests, copyWeekUnit, isWeekSport, maxDailyUnits, moveWeekUnit, nextTimedWeekUnit, plannedActivity, repeatedWeekStartTimes, sanitizeQuestWeek, weekActivities, weekDayIndex, weekDays, weekDayDescription, weekSportUnits, type WeekActivity, type WeekSlot, type WeekUnit } from "@/lib/weeklyQuestPlan.mjs";

type Saved = { week: WeekSlot[]; check?: { day: string; value: Readiness } };
const emptyUnit:WeekUnit={kind:"flexible",time:"",sport:""};
// Use the same zone as questDay, even when the device is travelling.
const questClock = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const readinessChoices = { ready: "Fit", easy: "Wenig Energie", rest: "Pause" } as const;

export function PersonalQuestWeek({ profile, onReminderChange }: { onReminderChange?:(notice:WeeklyQuestNotice|null)=>void; profile: { id: string; goal_primary: string | null; limitations: string | null; level?: number | null } }) {
  const key = `bodyquest-quest-week:${profile.id}`;
  const [draft, setDraft] = useState<WeekSlot[]>(() => sanitizeQuestWeek());
  const [saved, setSaved] = useState<Saved | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [status, setStatus] = useState("");
  const [showMissing, setShowMissing] = useState(false);
  const [editing, setEditing] = useState(false);
  const editorSummary=useRef<HTMLElement>(null);
  const [selectedDay,setSelectedDay]=useState<number|null>(null);
  const [copy,setCopy]=useState<{day:number;entry:number}|null>(null);
  const [copyTarget,setCopyTarget]=useState("");
  const [copyNotice,setCopyNotice]=useState<{day:number;text:string}|null>(null);

  useEffect(() => {
    function refreshDay() {
      const now = new Date();
      setDay(questDay(now));
      setTime(questClock.format(now));
    }
    refreshDay();
    const timer = window.setInterval(refreshDay, 30_000);
    window.addEventListener("focus", refreshDay);
    try {
      const raw = JSON.parse(localStorage.getItem(key) || "null");
      if (Array.isArray(raw?.week)) {
        const week = sanitizeQuestWeek(raw.week);
        const check = typeof raw.check?.day === "string" && Object.hasOwn(readinessChoices, raw.check?.value)
          ? { day: raw.check.day, value: raw.check.value as Readiness } : undefined;
        setSaved({ week, check });
        setDraft(week);
      }
    } catch { /* No valid saved week on this browser. */ }
    setLoaded(true);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", refreshDay); };
  }, [key]);

  function persist(value: Saved, success: string) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      setStatus("Nicht gespeichert. Der bisherige Stand bleibt. Prüfe den Browserspeicher und versuche es erneut.");
      return false;
    }
    setSaved(value);
    setStatus(success);
    return true;
  }

  function change(index:number,entry:number,patch:Partial<WeekUnit>){
    setDraft(current=>current.map((slot,i)=>i!==index?slot:entry===0?{...slot,...patch}:
      {...slot,more:slot.more?.map((unit,j)=>j===entry-1?{...unit,...patch}:unit)}));
  }
  function addUnit(index:number){
    setDraft(current=>current.map((slot,i)=>i!==index||!isWeekSport(slot.kind)||(slot.more?.length??0)>=maxDailyUnits-1?
      slot:{...slot,more:[...slot.more??[],{...emptyUnit}]}));
  }
  function removeUnit(index:number,entry:number){
    if(copy?.day===index){setCopy(null);setCopyTarget("");}
    setDraft(current=>current.map((slot,i)=>{
      if(i!==index)return slot;
      if(entry===0){const [next,...rest]=slot.more??[];return next?{...next,more:rest}:emptyUnit;}
      return {...slot,more:slot.more?.filter((_,j)=>j!==entry-1)};
    }));
  }

  function applyTransfer(mode:"copy"|"move"){
    if(!copy||copyTarget==="")return;
    const target=Number(copyTarget);
    const transfer=mode==="move"?moveWeekUnit:copyWeekUnit;
    const result=transfer(draft,copy.day,copy.entry,target);
    if(result.status!=="added"){
      const reason={invalid:"Wähle eine Sportart und einen anderen Tag.",rest:"Der gewählte Tag ist ein Ruhetag.",duplicate:"Diese Einheit steht an dem Tag schon im Plan.",full:"Der gewählte Tag hat schon fünf Einheiten."}[result.status];
      setCopyNotice({day:copy.day,text:reason});
      return;
    }
    setDraft(result.week);
    setCopyNotice({day:copy.day,text:"Nach "+weekDays[target].label+(mode==="move"?" verschoben.":" kopiert.")+" Speichere den Wochenplan, um die Änderung zu übernehmen."});
    setCopy(null);setCopyTarget("");
  }

  function discardDraft(){
    setDraft(saved?.week??sanitizeQuestWeek());
    setCopy(null);setCopyTarget("");setCopyNotice(null);
    setEditing(false);
    setShowMissing(false);
    setStatus("Ungespeicherte Änderungen verworfen.");
    requestAnimationFrame(()=>editorSummary.current?.focus());
  }

  function editDay(index:number){
    setEditing(true);
    requestAnimationFrame(()=>{
      const group=document.getElementById("quest-week-editor-day-"+index);
      group?.querySelector("select")?.focus({preventScroll:true});
      group?.scrollIntoView({block:"start"});
    });
  }

  const todayIndex = day ? weekDayIndex(day) : -1;
  const readiness = saved?.check?.day === day ? saved?.check?.value : undefined;
  const shownDay=selectedDay??todayIndex;
  const nextTimed = saved ? nextTimedWeekUnit(saved.week, todayIndex, time) : null;
  const suggestions = saved && day ? buildWeeklyQuests(profile, saved.week, readiness ?? "easy", day) : [];
  return (
    <section id="quest-week" className="card mb-4 grid scroll-m-4 gap-3" aria-labelledby="quest-week-title" data-bodyquest-week-multiple-sports>
      <header className="flex items-start gap-2">
        <CalendarDays size={21} className="mt-1 shrink-0 text-accent" aria-hidden="true" />
        <div>
          <h2 id="quest-week-title" className="font-display text-xl font-semibold">Deine Quest-Woche</h2>
          <p className="text-sm text-muted">Ziel: {goalLabel(profile.goal_primary)}. Passe deinen Plan an deinen Alltag an.</p>
        </div>
      </header>
      {loaded && <FeaturedWeeklyQuest profile={profile} week={saved?.week} day={day} readiness={readiness} onReminderChange={onReminderChange}/>}
      {loaded && <details open={editing} onToggle={event => setEditing(event.currentTarget.open)} className="rounded-xl border border-accent/25 p-3">
        <summary ref={editorSummary} className="cursor-pointer font-semibold text-accent">{saved ? "Sporttage und Erholung ändern" : "Sporttage und Erholung eintragen"}</summary>
        <form className="mt-3 grid gap-2" onSubmit={event => {
          event.preventDefault();
          const missingDay=draft.findIndex(slot=>slot.more?.some(unit=>!isWeekSport(unit.kind)));
          if(missingDay>=0){
            const entry=(draft[missingDay].more?.findIndex(unit=>!isWeekSport(unit.kind))??0)+1;
            setShowMissing(true);
            setStatus("");
            document.getElementById(`quest-week-sport-${missingDay}-${entry}`)?.focus();
            return;
          }
          const week = sanitizeQuestWeek(draft);
          if (!persist({ week, check: saved?.check }, "Wochenplan übernommen.")) return;
          setDraft(week);
          setShowMissing(false);
          setEditing(false);setCopy(null);setCopyTarget("");setCopyNotice(null);
        }}>
          <p className="text-sm text-muted">Plane bis zu {maxDailyUnits} Einheiten pro Tag, zum Beispiel Krafttraining am Morgen und Padel am Abend. Uhrzeiten sind freiwillig. Ein Ruhetag bleibt frei.</p>
          {weekDays.map(({index,label})=>{
            const slot=draft[index];
            const units=[slot,...slot.more??[]];
            const repeatedTimes=repeatedWeekStartTimes(slot);
            return <fieldset key={label} id={"quest-week-editor-day-"+index} className="grid min-w-0 scroll-m-4 gap-2 rounded-lg border border-accent/20 p-2">
              <legend className="px-1 text-sm font-semibold">{label}</legend>
              {units.map((unit,entry)=>{
                const needsSport=showMissing&&entry>0&&!isWeekSport(unit.kind);
                const fieldId=`quest-week-sport-${index}-${entry}`;
                return <div key={entry} className={entry>0?"grid min-w-0 gap-1.5 border-t border-accent/20 pt-2":"grid min-w-0 gap-1.5"}>
                {units.length>1&&<div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted">Einheit {entry+1}</span>
                  <button type="button" className="btn-ghost min-h-11 px-2 text-xs" aria-label={`Einheit ${entry+1} am ${label} entfernen`} onClick={()=>removeUnit(index,entry)}>Entfernen</button>
                </div>}
                <div className="grid min-w-0 grid-cols-2 gap-2">
                  <label className="grid min-w-0 gap-1 text-xs text-muted">
                    <span>Sportart</span>
                    <select id={fieldId} aria-invalid={needsSport||undefined} aria-describedby={needsSport?fieldId+"-error":undefined}
                      aria-label={entry===0?`Sport oder Erholung am ${label}`:`Sportart für Einheit ${entry+1} am ${label}`}
                      className="field min-h-11 min-w-0 w-full px-1.5" value={unit.kind}
                      onChange={event=>{const kind=event.target.value as WeekActivity;change(index,entry,{kind,...(!isWeekSport(kind)?{time:"",sport:""}:{})});}}>
                      {Object.entries(weekActivities).map(([id,name])=>{
                        if(entry>0&&id==="recovery")return null;
                        const placeholder=entry>0&&id==="flexible";
                        const blocked=entry===0&&units.length>1&&!isWeekSport(id);
                        return <option value={id} key={id} disabled={placeholder||blocked}>{placeholder?"Sport wählen":name}</option>;
                      })}
                    </select>
                    {needsSport&&<span id={fieldId+"-error"} role="alert" className="text-accent">Wähle eine Sportart oder entferne diese leere Einheit.</span>}
                  </label>
                  {isWeekSport(unit.kind)&&<label className="grid min-w-0 gap-1 text-xs text-muted">
                    <span>Uhrzeit</span><input aria-label={entry===0?`Uhrzeit am ${label}`:`Uhrzeit für Einheit ${entry+1} am ${label}`}
                      type="time" className="field min-h-11 min-w-0 w-full px-1.5" value={unit.time}
                      onChange={event=>change(index,entry,{time:event.target.value})} />
                  </label>}
                  {unit.kind==="other"&&<label className="col-span-2 grid min-w-0 gap-1 text-xs text-muted">
                    Welche Sportart?
                    <input aria-label={entry===0?`Andere Sportart am ${label}`:`Andere Sportart für Einheit ${entry+1} am ${label}`} maxLength={30}
                      className="field min-w-0 w-full" value={unit.sport} placeholder="Z. B. Schwimmen" onChange={event=>change(index,entry,{sport:event.target.value})} />
                  </label>}
                </div>
                {isWeekSport(unit.kind)&&<button type="button" className="btn-ghost min-h-11 justify-self-start px-2 text-xs"
                  aria-expanded={copy?.day===index&&copy.entry===entry} aria-label={`Einheit ${entry+1} am ${label} kopieren oder verschieben`}
                  onClick={()=>{setCopy(copy?.day===index&&copy.entry===entry?null:{day:index,entry});setCopyTarget("");setCopyNotice(null);}}>Kopieren / verschieben</button>}
                {copy?.day===index&&copy.entry===entry&&isWeekSport(unit.kind)&&<div className="grid gap-1 rounded-lg bg-white/5 p-2" data-bodyquest-week-copy-unit>
                  <label className="grid gap-1 text-xs">Zieltag auswählen
                    <select aria-label="Zieltag auswählen" className="field min-h-11 w-full min-w-0" value={copyTarget}
                      onChange={event=>{setCopyTarget(event.target.value);setCopyNotice(null);}}>
                      <option value="">Tag wählen</option>
                      {weekDays.filter(day=>day.index!==index).map(day=>{
                        const result=copyWeekUnit(draft,index,entry,day.index).status;
                        const hint=result==="rest"?" (Ruhetag)":result==="duplicate"?" (bereits eingetragen)":result==="full"?" (voll)":"";
                        return <option key={day.index} value={day.index} disabled={result!=="added"}>{day.label}{hint}</option>;
                      })}
                    </select>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="btn-primary min-h-11 px-2 text-xs"
                      disabled={copyTarget===""||copyWeekUnit(draft,index,entry,Number(copyTarget)).status!=="added"}
                      onClick={()=>applyTransfer("copy")}>Zum Tag hinzufügen</button>
                    <button type="button" className="btn-ghost min-h-11 px-2 text-xs"
                      disabled={copyTarget===""||copyWeekUnit(draft,index,entry,Number(copyTarget)).status!=="added"}
                      onClick={()=>applyTransfer("move")}>Auf diesen Tag verschieben</button>
                  </div>
                </div>}
              </div>})}
              {repeatedTimes.length>0&&<p role="status" className="text-xs text-accent">
                Mehrere Einheiten starten zur gleichen Uhrzeit: {repeatedTimes.join(", ")} Uhr. Prüfe, ob das so geplant ist.
              </p>}
              {copyNotice?.day===index&&<p role="status" className="text-xs text-accent">{copyNotice.text}</p>}
              {isWeekSport(slot.kind)&&units.length<maxDailyUnits&&<button type="button" className="btn-ghost min-h-11 justify-self-start px-2 text-sm text-accent"
                aria-label={`Einheit am ${label} hinzufügen`} onClick={()=>addUnit(index)}>+ Einheit hinzufügen</button>}
            </fieldset>;
          })}
          <div className="grid gap-2 sm:flex">
            <button type="submit" className="btn-primary min-h-11">Wochenplan speichern</button>
            <button type="button" className="btn-ghost min-h-11" onClick={discardDraft}>Änderungen verwerfen</button>
          </div>
        </form>
      </details>}
      {status && <p role="status" className="text-xs text-accent">{status}</p>}
      {saved && day && <>
        <ul className="grid grid-cols-7 gap-1" aria-label="Deine Sportwoche">
          {weekDays.map(({index,short,label})=>{
            const slot=saved.week[index],count=weekSportUnits(slot).length;
            return <li key={label} className="min-w-0">
              <button type="button" aria-current={index===todayIndex?"date":undefined} aria-pressed={index===shownDay}
                aria-label={label+": "+weekDayDescription(slot)} onClick={()=>setSelectedDay(index)}
                className={`grid h-11 w-full place-items-center rounded-lg border text-xs ${index===shownDay?"border-accent bg-accent/15 font-bold text-accent":"border-accent/20 text-muted"}`}>
                {short}{count>1?<span aria-hidden="true" className="-mt-1 text-[10px]">{count}</span>:
                  <span aria-hidden="true" className={`-mt-1 h-1 w-1 rounded-full ${slot.kind==="flexible"?"bg-transparent":"bg-accent"}`}/>}
              </button>
            </li>;
          })}
        </ul>
        <p className="break-words text-sm text-muted">
          {shownDay===todayIndex?"Heute: ":""}{weekDays[shownDay]?.label} · {weekDayDescription(saved.week[shownDay])}
        </p>
        {nextTimed && <p className="break-words text-xs text-muted" data-bodyquest-week-next-start>
          <strong>Nächster Start mit Uhrzeit:</strong>{" "}
          {nextTimed.daysAway === 0 ? "Heute" : nextTimed.daysAway === 1 ? "Morgen" :
            weekDays[nextTimed.index].label + (nextTimed.daysAway === 7 ? " nächste Woche" : "")}
          {" · "}{nextTimed.unit.time} Uhr · {plannedActivity(nextTimed.unit)}
        </p>}
        <QuestWeekAgenda week={saved.week} today={todayIndex} onEdit={editDay}/>
        <div role="group" aria-label="Wie fühlst du dich heute?" className="grid gap-1.5">
          <p className="text-sm font-semibold">Wie fühlst du dich heute?</p>
          <div className="flex flex-wrap gap-1.5">
            {(Object.entries(readinessChoices) as [Readiness, string][]).map(([value, name]) => <button key={value} type="button" aria-pressed={readiness === value}
              onClick={() => persist({ week: saved.week, check: { day, value } }, "Tagesfokus aktualisiert.")}
              className={`${readiness === value ? "btn-primary" : "btn-ghost"} min-h-11 px-2.5 text-xs`}>{name}</button>)}
          </div>
        </div>
        <div aria-live="polite" className="rounded-xl border border-accent/25 bg-accent/5 p-3">
          {suggestions[0] && <><h3 className="font-semibold text-accent">{suggestions[0].title}</h3><p className="mt-1 break-words text-sm">{suggestions[0].detail}</p></>}
        </div>
        <details className="rounded-xl border border-accent/20 p-3">
          <summary className="cursor-pointer text-sm font-semibold">Weitere kleine Aufgaben für heute</summary>
          <ul className="mt-2 grid gap-2">
            {suggestions.slice(1).map(item => <li key={item.key} className="text-sm"><strong>{item.title}</strong><p className="text-muted">{item.detail}</p></li>)}
          </ul>
        </details>
      </>}
      <p className="text-xs text-muted">Persönliche Vorschläge ohne XP. Dein Wochenplan bleibt in diesem Browser; die offiziellen Quests und Nachweise bleiben unverändert.</p>
    </section>
  );
}
