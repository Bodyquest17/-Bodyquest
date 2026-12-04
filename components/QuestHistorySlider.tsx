"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, History } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import type { Mission } from "@/components/MissionCard";

function historyStatus(m: Mission) {
  switch (m.status) {
    case "approved":
    case "done": return { label: `+${m.xp} XP`, color: "text-accent" };
    case "pending": return { label: "In Prüfung", color: "text-muted" };
    case "rejected": return { label: "Abgelehnt", color: "text-muted" };
    default: return { label: "Offen", color: "text-muted" };
  }
}

export function QuestHistorySlider({ missions }: { missions: Mission[] }) {
  const [picked, setPicked] = useState<string | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const days = useMemo(() => {
    const byDate = new Map<string, Mission[]>();
    for (const mission of missions) {
      const row = byDate.get(mission.mission_date);
      if (row) row.push(mission);
      else byDate.set(mission.mission_date, [mission]);
    }
    return [...byDate.entries()].sort(([a],[b]) => b.localeCompare(a));
  }, [missions]);
  const index = Math.max(0, days.findIndex(([date]) => date === picked));
  const day = days[index];

  function move(delta: number) {
    const next = days[index + delta];
    if (next) setPicked(next[0]);
  }

  return (
    <section className="mt-8 min-w-0" aria-labelledby="quest-history-heading">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="quest-history-heading" className="font-display text-2xl font-semibold">Verlauf</h2>
        {days.length > 1 && <span className="text-xs text-muted">Wischen oder blättern</span>}
      </div>
      {day ? (
        <div className="card space-y-3">
          <div className="flex items-center justify-between gap-2" role="group" aria-label="Verlaufstage wechseln">
            <button type="button" className="btn-ghost min-h-11 px-2.5" aria-label="Neuerer Tag" onClick={() => move(-1)} disabled={index === 0}><ArrowLeft size={18} aria-hidden="true" /></button>
            <p className="text-sm font-semibold tabular-nums text-accent" aria-live="polite">Tag {index + 1} von {days.length}</p>
            <button type="button" className="btn-ghost min-h-11 px-2.5" aria-label="Älterer Tag" onClick={() => move(1)} disabled={index + 1 >= days.length}><ArrowRight size={18} aria-hidden="true" /></button>
          </div>
          <div
            className="min-w-0 touch-pan-y border-t border-accent/15 pt-3"
            onTouchStart={event => {
              const point = event.touches[0];
              touch.current = event.touches.length === 1 && point ? { x: point.clientX, y: point.clientY } : null;
            }}
            onTouchCancel={() => { touch.current = null; }}
            onTouchEnd={event => {
              const from = touch.current, to = event.changedTouches[0];
              touch.current = null;
              if (!from || !to || event.touches.length) return;
              const x = to.clientX - from.x, y = to.clientY - from.y;
              if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.4) move(x < 0 ? 1 : -1);
            }}
          >
            <h3 className="mb-2 font-semibold">{new Date(`${day[0]}T12:00:00`).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" })}</h3>
            <ul className="grid gap-1.5 text-sm">
              {day[1].map(mission => {
                const state = historyStatus(mission);
                return <li key={mission.id} className="flex justify-between gap-2"><span className="min-w-0 break-words">{mission.title}</span><span className={`shrink-0 ${state.color}`}>{state.label}</span></li>;
              })}
            </ul>
          </div>
        </div>
      ) : <EmptyState icon={History} title="Noch kein Verlauf" text="Hier siehst du deine vergangenen Missionen." />}
    </section>
  );
}
