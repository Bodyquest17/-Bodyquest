"use client";

import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import { QuestWeekSyncPreview } from "@/components/QuestWeekSyncPreview";
import { questWeekSyncPreviewAllowed } from "@/lib/questWeekSync.mjs";
import { goalLabel } from "@/lib/goals";
import { questDay, type Readiness } from "@/lib/adaptiveQuests.mjs";
import { buildWeeklyQuests, plannedActivity, sanitizeQuestWeek, weekActivities, weekDayIndex, weekDays, type WeekActivity, type WeekSlot } from "@/lib/weeklyQuestPlan.mjs";

type Saved = { week: WeekSlot[]; check?: { day: string; value: Readiness } };
const syncPreviewEnabled = questWeekSyncPreviewAllowed(process.env.NEXT_PUBLIC_VERCEL_ENV,process.env.NEXT_PUBLIC_BODYQUEST_QUEST_SYNC_PREVIEW);
const readinessChoices = { ready: "Fit", easy: "Wenig Energie", rest: "Pause" } as const;

export function PersonalQuestWeek({ profile }: { profile: { id: string; goal_primary: string | null; limitations: string | null } }) {
  const key = `bodyquest-quest-week:${profile.id}`;
  const [draft, setDraft] = useState<WeekSlot[]>(() => sanitizeQuestWeek());
  const [saved, setSaved] = useState<Saved | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [day, setDay] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    function refreshDay() { setDay(questDay()); }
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
    setSaved(value);
    try {
      localStorage.setItem(key, JSON.stringify(value));
      setStatus(success);
    } catch {
      setStatus("Für diese Ansicht übernommen. Dieser Browser konnte den Plan nicht speichern.");
    }
  }

  function change(index: number, patch: Partial<WeekSlot>) {
    setDraft(current => current.map((slot, i) => i === index ? { ...slot, ...patch } : slot));
  }

  const todayIndex = day ? weekDayIndex(day) : -1;
  const readiness = saved?.check?.day === day ? saved?.check?.value : undefined;
  const nextIndex = saved && todayIndex >= 0
    ? Array.from({ length: 7 }, (_, offset) => (todayIndex + offset + 1) % 7)
        .find(index => saved.week[index].kind !== "flexible" && saved.week[index].kind !== "recovery")
    : undefined;
  const suggestions = saved && day ? buildWeeklyQuests(profile, saved.week, readiness ?? "easy", day) : [];
  return (
    <section id="quest-week" className="card mb-4 grid scroll-m-4 gap-3" aria-labelledby="quest-week-title">
      <header className="flex items-start gap-2">
        <CalendarDays size={21} className="mt-1 shrink-0 text-accent" aria-hidden="true" />
        <div>
          <h2 id="quest-week-title" className="font-display text-xl font-semibold">Deine Quest-Woche</h2>
          <p className="text-sm text-muted">Ziel: {goalLabel(profile.goal_primary)}. Passe deinen Plan an deinen Alltag an.</p>
        </div>
      </header>
      {loaded && <details open={editing} onToggle={event => setEditing(event.currentTarget.open)} className="rounded-xl border border-accent/25 p-3">
        <summary className="cursor-pointer font-semibold text-accent">{saved ? "Sporttage und Erholung ändern" : "Sporttage und Erholung eintragen"}</summary>
        <form className="mt-3 grid gap-2" onSubmit={event => {
          event.preventDefault();
          const week = sanitizeQuestWeek(draft);
          setDraft(week);
          persist({ week, check: saved?.check }, "Wochenplan übernommen.");
          setEditing(false);
        }}>
          <p className="text-sm text-muted">Wann hast du Fußball, Kraftsport oder einen anderen Sport? Trag auch feste Ruhetage ein. Uhrzeiten sind freiwillig.</p>
          {weekDays.map(({ index, label }) => {
            const slot = draft[index];
            return <fieldset key={label} className="grid min-w-0 grid-cols-2 gap-2 rounded-lg border border-accent/20 p-2">
              <legend className="px-1 text-sm font-semibold">{label}</legend>
              <label className="grid min-w-0 gap-1 text-xs text-muted">
                <span>Schwerpunkt</span>
                <select aria-label={`Sport oder Erholung am ${label}`} className="field min-h-11 w-full px-1.5" value={slot.kind} onChange={event => change(index, { kind: event.target.value as WeekActivity })}>
                  {Object.entries(weekActivities).map(([id, name]) => <option value={id} key={id}>{name}</option>)}
                </select>
              </label>
              {slot.kind !== "recovery" && slot.kind !== "flexible" && <label className="grid min-w-0 gap-1 text-xs text-muted">
                <span>Uhrzeit</span><input aria-label={`Uhrzeit am ${label}`} type="time" className="field min-h-11 min-w-0 w-full px-1.5" value={slot.time} onChange={event => change(index, { time: event.target.value })} />
              </label>}
              {slot.kind === "other" && <label className="col-span-2 grid min-w-0 gap-1 text-xs text-muted">
                Welche Sportart?
                <input aria-label={`Andere Sportart am ${label}`} maxLength={30} className="field w-full" value={slot.sport} placeholder="Z. B. Padel" onChange={event => change(index, { sport: event.target.value })} />
              </label>}
            </fieldset>;
          })}
          <button type="submit" className="btn-primary">Wochenplan speichern</button>
        </form>
      </details>}
      {status && <p role="status" className="text-xs text-accent">{status}</p>}
      {saved && day && <>
        <ul className="grid grid-cols-7 gap-1" aria-label="Deine Sportwoche">
          {weekDays.map(({ index, short, label }) => {
            const slot = saved.week[index];
            return <li key={label} aria-current={index === todayIndex ? "date" : undefined} aria-label={`${label}: ${plannedActivity(slot)}${slot.time ? ", " + slot.time : ""}`}
              className={`grid h-10 place-items-center rounded-lg border text-xs ${index === todayIndex ? "border-accent bg-accent/15 font-bold text-accent" : "border-accent/20 text-muted"}`}>
              {short}<span aria-hidden="true" className={`-mt-1 h-1 w-1 rounded-full ${slot.kind === "flexible" ? "bg-transparent" : "bg-accent"}`} />
            </li>;
          })}
        </ul>
        <p className="text-sm text-muted">Heute: {weekDays[todayIndex]?.label} · {plannedActivity(saved.week[todayIndex])}{saved.week[todayIndex].time && ` · ${saved.week[todayIndex].time} Uhr`}</p>
        {nextIndex !== undefined && nextIndex !== todayIndex && <p className="text-xs text-muted">
          Als Nächstes: {weekDays[nextIndex].label} · {plannedActivity(saved.week[nextIndex])}{saved.week[nextIndex].time && ` · ${saved.week[nextIndex].time} Uhr`}
        </p>}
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
      {loaded&&syncPreviewEnabled&&<QuestWeekSyncPreview key={key} ownerId={profile.id} week={saved?.week} stopAdopt={editing}
        onAdopt={week=>{
          setDraft(week);
          persist({week,check:saved?.check},"Online-Plan auf diesem Gerät gespeichert.");
        }}
      />}
      <p className="text-xs text-muted">Persönliche Vorschläge ohne XP. {syncPreviewEnabled?"Der Wochenplan bleibt standardmäßig in diesem Browser.":"Dein Wochenplan bleibt in diesem Browser."} Die offiziellen Quests und Nachweise bleiben unverändert.</p>
    </section>
  );
}
