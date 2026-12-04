"use client";

import { useEffect, useState } from "react";
import { History, Moon } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { missionWindow, summarizeMissions, type MissionPeriod } from "@/lib/missionProgress.mjs";
import { useQuestDay } from "@/lib/useQuestDay";

const dateLabel = new Intl.DateTimeFormat("de-DE", {
  timeZone: "Europe/Berlin", day: "numeric", month: "numeric", year: "numeric",
});
const periodChoices = [7, 30] as const;
type Summary = NonNullable<ReturnType<typeof summarizeMissions>>;
type Result =
  | { key: string; state: "ready"; summary: Summary }
  | { key: string; state: "unavailable" };

export function MissionHistoryOverview({ userId }: { userId: string }) {
  const day = useQuestDay();
  const [period, setPeriod] = useState<MissionPeriod>(7);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const resultKey = JSON.stringify([userId, day, period, attempt]);
  const range = day ? missionWindow(day, period) : null;

  useEffect(() => {
    if (!day) return;
    const controller = new AbortController();
    const dateRange = missionWindow(day, period);
    async function load() {
      try {
        const response = await getSupabase().from("daily_missions")
          .select("id,mission_date,status,category", { count: "exact" })
          .eq("user_id", userId)
          .gte("mission_date", dateRange.start)
          .lte("mission_date", dateRange.end)
          .order("mission_date", { ascending: false })
          .order("id", { ascending: true })
          .limit(250)
          .abortSignal(controller.signal);
        if (controller.signal.aborted) return;
        const summary = response.error ? null : summarizeMissions(response.data, response.count, dateRange);
        setResult(summary ? { key: resultKey, state: "ready", summary } : { key: resultKey, state: "unavailable" });
      } catch {
        if (!controller.signal.aborted) setResult({ key: resultKey, state: "unavailable" });
      }
    }
    void load();
    return () => controller.abort();
  }, [day, period, resultKey, userId]);

  const current = result?.key === resultKey ? result : null;
  return (
    <section className="card mt-8 grid gap-3" aria-labelledby="mission-history-overview">
      <h2 id="mission-history-overview" className="flex items-center gap-2 font-display text-2xl font-semibold">
        <History size={22} className="text-accent" aria-hidden="true" /> Dein Missionsverlauf
      </h2>
      <p className="text-sm text-muted">Nur bestätigte XP-Missionen, nach dem Datum der Mission. Offene Nachweise und persönliche Quests zählen hier nicht.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Zeitraum des Missionsverlaufs">
        {periodChoices.map((days) => (
          <button key={days} className={period === days ? "btn-primary" : "btn-ghost"} type="button" aria-pressed={period === days} onClick={() => setPeriod(days)}>
            Letzte {days} Tage
          </button>
        ))}
      </div>
      {range && <p className="text-xs text-muted">{dateLabel.format(new Date(range.start + "T12:00:00Z"))} bis {dateLabel.format(new Date(range.end + "T12:00:00Z"))}</p>}
      {!current ? <p className="text-sm text-muted" role="status">Missionsverlauf wird geladen …</p> :
        current.state === "unavailable" ? (
          <div className="grid gap-2">
            <p className="text-sm text-muted" role="status">Der Zeitraum konnte nicht vollständig geladen werden. Es werden keine Zahlen angezeigt.</p>
            <button type="button" className="btn-ghost w-fit" onClick={() => setAttempt((value) => value + 1)}>Erneut versuchen</button>
          </div>
        ) : current.summary.confirmed === 0 ? (
          <p className="text-sm text-muted" role="status">In diesem Zeitraum gibt es noch keine bestätigten Missionen.</p>
        ) : (
          <div className="grid gap-2" aria-live="polite">
            <p><strong>{current.summary.confirmed}</strong> bestätigt an <strong>{current.summary.activeDays}</strong> {current.summary.activeDays === 1 ? "Tag" : "Tagen"}.</p>
            <p className="flex items-center gap-2 text-sm"><Moon size={18} className="text-accent" aria-hidden="true" />
              {current.summary.recoveryDays === null ? "Regeneration ist nicht vollständig zugeordnet." :
                current.summary.recoveryDays === 0 ? "Noch kein bestätigter Regenerationstag im Zeitraum." :
                current.summary.recoveryDays === 1 ? "Regeneration an 1 Tag bestätigt." : "Regeneration an " + current.summary.recoveryDays + " Tagen bestätigt."}
            </p>
          </div>
        )}
    </section>
  );
}
