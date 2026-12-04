"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { hydrationCalendar, hydrationIsDue, isReminderTime, localReminderDay, type HydrationSettings } from "@/lib/hydrationReminder.mjs";

const DEFAULT = {enabled:false,time:"14:00",dismissed:null};

export function HydrationReminder({ userId }: { userId:string }) {
  const key = `bodyquest-water-reminder:${userId}`;
  const [settings,setSettings]=useState<HydrationSettings>(DEFAULT);
  const [draft,setDraft]=useState<HydrationSettings>(DEFAULT);
  const [now,setNow]=useState<Date|null>(null);
  const [status,setStatus]=useState("");

  useEffect(()=>{
    try {
      const row = JSON.parse(localStorage.getItem(key) || "null");
      if (row && isReminderTime(row.time)) {
        const restored = {enabled:row.enabled===true,time:row.time,dismissed:typeof row.dismissed==="string"?row.dismissed:null};
        setSettings(restored);setDraft(restored);
      }
    } catch { /* Leave the reminder disabled. */ }
    const update=()=>setNow(new Date());
    update();
    const timer=setInterval(update,20_000);
    document.addEventListener("visibilitychange",update);
    return ()=>{clearInterval(timer);document.removeEventListener("visibilitychange",update);};
  },[key]);

  function storeSettings(next:HydrationSettings, message:string) {
    try {
      localStorage.setItem(key,JSON.stringify(next));
      setSettings(next);setDraft(next);setStatus(message);setNow(new Date());
    } catch { setStatus("Speichern auf diesem Gerät nicht möglich."); }
  }

  function downloadCalendar() {
    const event=hydrationCalendar(draft.time,new Date(),crypto.randomUUID());
    if (!event) {setStatus("Bitte wähle eine gültige Uhrzeit.");return;}
    const href=URL.createObjectURL(new Blob([event],{type:"text/calendar;charset=utf-8"}));
    const a=document.createElement("a");
    a.href=href;a.download="bodyquest-trink-erinnerung.ics";a.click();
    setTimeout(()=>URL.revokeObjectURL(href),30_000);
    setStatus("Kalenderdatei erstellt. Öffne sie und füge den täglichen Termin mit Hinweis hinzu.");
  }

  const due=now && hydrationIsDue(settings,now);
  return <div id="health-water-reminder" tabIndex={-1} className="scroll-m-4">
    {due && <div className="mb-2 rounded-xl border border-accent/30 bg-accent/10 p-3">
      <p role="status" className="text-sm font-semibold">Zeit für eine Trinkpause.</p>
      <button type="button" className="min-h-11 text-sm underline underline-offset-2"
        onClick={()=>storeSettings({...settings,dismissed:localReminderDay(new Date())},"Für heute ausgeblendet.")}>Für heute ausblenden</button>
    </div>}
    <details className="rounded-xl border border-accent/20 p-3">
      <summary className="cursor-pointer text-sm font-semibold text-accent"><Bell size={16} aria-hidden="true" className="mr-2 inline"/> Trink-Erinnerung</summary>
      <form className="mt-3 grid gap-2" onSubmit={event=>{
        event.preventDefault();
        if (isReminderTime(draft.time)) storeSettings({...draft,dismissed:settings.time===draft.time?settings.dismissed:null},"Erinnerung auf diesem Gerät gespeichert.");
      }}>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.enabled} onChange={event=>setDraft({...draft,enabled:event.target.checked})}/> Hinweis in Health anzeigen</label>
        <label className="grid gap-1 text-sm">Uhrzeit<input type="time" required value={draft.time} onChange={event=>setDraft({...draft,time:event.target.value})} className="field"/></label>
        <button type="submit" className="btn-primary px-2.5 text-sm">Erinnerung speichern</button>
        <p className="text-xs text-muted">Der In-App-Hinweis erscheint nur in Health. Für einen Hinweis bei geschlossener App kannst du einen täglichen Kalendertermin mit Erinnerung importieren.</p>
        <button type="button" onClick={downloadCalendar} className="btn-ghost px-2.5 text-sm">Täglichen Kalendertermin laden</button>
        {status && <p role="status" className="text-xs text-muted">{status}</p>}
      </form>
    </details>
  </div>;
}
