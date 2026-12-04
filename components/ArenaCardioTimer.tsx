"use client";

import { useEffect, useState } from "react";
import { HeartPulse, Pause, Play, RotateCcw } from "lucide-react";

const durations = [5, 10, 15, 20] as const;
const displayTime = (ms: number) => {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

export function ArenaCardioTimer() {
  const [minutes, setMinutes] = useState<(typeof durations)[number]>(10);
  const [remaining, setRemaining] = useState(10 * 60000);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (deadline === null) return;
    const sync = () => {
      const ms = Math.max(0, deadline - Date.now());
      setRemaining(ms);
      if (ms === 0) setDeadline(null);
    };
    const timer = window.setInterval(sync, 250);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [deadline]);

  function reset(next = minutes) {
    setDeadline(null);
    setMinutes(next);
    setRemaining(next * 60000);
    setStarted(false);
  }

  function startOrPause() {
    if (deadline !== null) {
      setRemaining(Math.max(0, deadline - Date.now()));
      setDeadline(null);
      return;
    }
    const duration = remaining > 0 ? remaining : minutes * 60000;
    setRemaining(duration);
    setDeadline(Date.now() + duration);
    setStarted(true);
  }

  const total = minutes * 60000;
  const percent = Math.floor(Math.max(0, Math.min(1, (total - remaining) / total)) * 100);
  const running = deadline !== null;
  const finished = started && remaining === 0;
  const button = running ? "Pausieren" : finished ? "Neu starten" : started ? "Fortsetzen" : "Cardio starten";

  return (
    <section className="card space-y-3 border border-accent/30 bg-gradient-to-br from-accent/10 via-surface to-surface" aria-labelledby="arena-cardio-timer">
      <header>
        <h2 id="arena-cardio-timer" className="flex items-center gap-2 font-display text-xl font-bold text-accent">
          <HeartPulse size={20} aria-hidden="true" /> Cardio-Timer
        </h2>
        <p className="text-sm text-muted">Starte direkt, auch ohne ausgewählte Übung. Für Gehen, Laufband, Rad oder lockeres Cardio.</p>
      </header>
      <div role="group" aria-label="Cardio-Dauer" className="grid grid-cols-2 gap-2 min-[365px]:grid-cols-4">
        {durations.map(value => (
          <button key={value} type="button" className={`${minutes === value ? "btn-primary" : "btn-ghost"} min-h-11 px-2 text-sm`}
            aria-pressed={minutes === value} disabled={running} onClick={() => reset(value)}>{value} Min.</button>
        ))}
      </div>
      <div className="rounded-xl border border-accent/20 bg-black/20 p-3 text-center">
        <p role="timer" aria-label="Verbleibende Zeit" className="font-display text-4xl font-bold tabular-nums text-accent">{displayTime(remaining)}</p>
        <p className="text-xs text-muted" role="status">{finished ? "Geschafft. Lass das Tempo ausklingen." : running ? "Timer läuft." : started ? "Pausiert." : "Bereit."}</p>
        <div role="progressbar" aria-label="Cardio-Fortschritt" aria-valuenow={percent} className="mt-2 h-2 overflow-hidden rounded-full bg-accent/15">
          <div className="h-full rounded-full bg-accent motion-safe:transition-[width] motion-safe:duration-300" style={{ width: `${percent}%` }} />
        </div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <button type="button" className="btn-primary min-h-11" onClick={startOrPause}>{running ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}{button}</button>
        <button type="button" className="btn-ghost min-h-11 min-w-11 px-2" aria-label="Timer zurücksetzen" onClick={() => reset()} disabled={!started}><RotateCcw size={17} aria-hidden="true" /></button>
      </div>
      <p className="text-xs text-muted">Timer bleibt hier und speichert kein Workout oder XP. Bei moderatem Tempo kannst du noch sprechen. <a className="text-accent underline" href="https://www.cdc.gov/physicalactivity/basics/measuring/index.html" rel="noopener noreferrer" target="_blank">CDC: Belastung einschätzen</a></p>
    </section>
  );
}
