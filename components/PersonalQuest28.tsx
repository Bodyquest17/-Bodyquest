"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { questDay } from "@/lib/adaptiveQuests.mjs";
import { normalizeQuest28, quest28Choices, quest28Phases, quest28StorageKey, quest28View, recordQuest28, startQuest28, type Quest28Choice, type Quest28Record } from "@/lib/quest28.mjs";

const choices = Object.entries(quest28Choices) as [Quest28Choice, string][];

function readQuest(key: string) {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try { return normalizeQuest28(JSON.parse(raw)); } catch { return null; }
}

export function PersonalQuest28({ owner }: { owner: string }) {
  const key = quest28StorageKey(owner);
  const [record, setRecord] = useState<Quest28Record | null>(null);
  const [today, setToday] = useState("");
  const [week, setWeek] = useState<number | null>(null);
  const [canStore, setCanStore] = useState(false);
  const [alert, setAlert] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    function refresh() {
      setToday(questDay());
      try { setRecord(readQuest(key)); setCanStore(true); }
      catch { setCanStore(false); setRecord(null); }
    }
    function sync(event: StorageEvent) { if (event.key === key || event.key === null) refresh(); }
    refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", sync);
    document.addEventListener("visibilitychange", refresh);
    const interval = window.setInterval(() => setToday(questDay()), 60_000);
    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", sync);
      document.removeEventListener("visibilitychange", refresh);
      window.clearInterval(interval);
    };
  }, [key]);

  function change(action: "start" | "clear" | "entry", choice: Quest28Choice | null = null) {
    setAlert("");
    try {
      const current = readQuest(key);
      const now = questDay();
      const next = action === "clear" ? null : action === "start" ? current ?? startQuest28(now) :
        current ? recordQuest28(current, now, choice) : null;
      if (next) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
      setRecord(next);
      setToday(now);
      setConfirmClear(false);
      if (action !== "entry") setWeek(null);
    } catch { setAlert("Der Check-in konnte nicht auf diesem Gerät gespeichert werden."); }
  }

  const view = record && today ? quest28View(record, today) : null;
  const activeWeek = week ?? view?.week ?? 0;
  const phase = quest28Phases[activeWeek];
  const entry = view && view.index !== null ? record?.entries[view.index] : null;

  return <section className="card my-5" aria-labelledby="quest28-title">
    <details>
      <summary className="min-h-11 cursor-pointer py-2 font-semibold text-accent">
        <h2 id="quest28-title" className="inline">28-Tage-Quest</h2>
        {view && <span className="ml-2 text-xs font-normal text-muted">{view.completed}/28 Check-ins</span>}
      </summary>
      <div className="mt-2 space-y-3">
        <p className="text-sm text-muted">Vier Wochen für deine Routine. Bewegung, Vorbereitung und Erholung zählen gleich. Kein zusätzliches Workout nötig.</p>
        <p className="text-xs text-muted">Nur in diesem Browser gespeichert. Keine XP, keine Nachweise und kein Einfluss auf deine anderen Quests.</p>
        {today && !canStore && <p className="text-sm text-muted">Lokales Speichern ist in diesem Browser nicht verfügbar.</p>}
        {today && canStore && !record && <button type="button" className="btn-primary min-h-11 w-full" onClick={() => change("start")}>Heute starten</button>}
        {record && view && <>
          <p role="status" className="text-sm text-accent">{view.completed} von 28 Check-ins{view.ended ? " · Zeitraum beendet" : ""}</p>
          <progress className="h-2 w-full accent-[#d6ad51]" value={view.completed} max={28} aria-label="Gespeicherte Check-ins" />
          <div className="grid grid-cols-4 gap-1" role="group" aria-label="Quest-Woche auswählen">
            {quest28Phases.map((item, index) => <button key={item.name} type="button" className={index === activeWeek ? "btn-primary min-h-11 px-1 text-xs" : "btn-ghost min-h-11 px-1 text-xs"}
              aria-pressed={index === activeWeek} onClick={() => setWeek(index)}>Woche {index + 1}</button>)}
          </div>
          <div className="rounded-lg border border-accent/20 p-3">
            <h3 className="font-semibold">{phase.name}</h3>
            <p className="mt-1 text-sm text-muted">{phase.hint}</p>
            <ol className="mt-3 grid grid-cols-7 gap-1" aria-label={`Tage in Woche ${activeWeek + 1}`}>
              {Array.from({ length: 7 }, (_, j) => {
                const index = activeWeek * 7 + j;
                const current = index === view.index;
                const marked = (view.ended || (view.index !== null && index <= view.index)) ? record.entries[index] : null;
                return <li key={index} aria-current={current ? "date" : undefined} aria-label={`Tag ${index + 1}: ${marked ? quest28Choices[marked] : "kein Check-in"}`}
                  className={`grid h-8 place-items-center rounded border text-xs ${current ? "border-accent text-accent" : "border-white/10 text-muted"}`}>
                  {marked ? <Check size={15} aria-hidden="true" /> : <span aria-hidden="true">{index + 1}</span>}
                </li>;
              })}
            </ol>
          </div>
          {view.index !== null && <div className="space-y-2">
            <p className="text-sm font-semibold">Tag {view.index + 1}: Was hat heute gepasst?</p>
            <div className="grid grid-cols-3 gap-1" role="group" aria-label="Heutiger Check-in">
              {choices.map(([id, label]) => <button type="button" key={id}
                className={entry === id ? "btn-primary min-h-11 px-1 text-xs" : "btn-ghost min-h-11 px-1 text-xs"}
                aria-pressed={entry === id} onClick={() => change("entry", id)}>{label}</button>)}
            </div>
            {entry && <button type="button" className="btn-ghost min-h-11 text-xs" onClick={() => change("entry")}>Check-in zurücknehmen</button>}
          </div>}
          {view.ended && <p className="text-sm text-muted">Auch mit freien Tagen kannst du auf deine Fortschritte zurückblicken.</p>}
          {confirmClear ? <div className="space-y-2">
            <p className="text-sm">Deinen Plan und alle Check-ins auf diesem Gerät löschen?</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className="btn-ghost min-h-11 text-sm" onClick={() => setConfirmClear(false)}>Behalten</button>
              <button type="button" className="btn-ghost min-h-11 text-sm" onClick={() => change("clear")}>Plan löschen</button>
            </div>
          </div> : <button type="button" className="btn-ghost min-h-11 text-xs" onClick={() => setConfirmClear(true)}>28-Tage-Plan zurücksetzen</button>}
        </>}
        {alert && <p role="alert" className="text-sm text-red-400">{alert}</p>}
      </div>
    </details>
  </section>;
}
