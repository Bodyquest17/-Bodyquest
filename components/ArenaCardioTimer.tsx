"use client";

import { useEffect, useState } from "react";
import { HeartPulse, Pause, Play, RotateCcw } from "lucide-react";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import { cardioTimerCopy } from "@/lib/arena-cardio-timer-copy";

const durations = [5, 10, 15, 20] as const;
export function ArenaCardioTimer({ visible }: { visible: boolean }) {
  const { language, direction } = useBodyQuestLocale();
  const [title, intro, durationLabel, minutesFormat, remainingLabel, readyLabel, runningLabel, pausedLabel,
    finishedLabel, progressLabel, startLabel, pauseLabel, resumeLabel, restartLabel, resetLabel,
    note, source] = cardioTimerCopy[language];
  const locale = language === "ar" ? "ar-u-nu-arab" : language;
  const number = new Intl.NumberFormat(locale);
  const twoDigits = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });
  const [minutes, setMinutes] = useState<(typeof durations)[number]>(10);
  const [remaining, setRemaining] = useState(10 * 60000);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!visible || deadline === null) return;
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
  }, [deadline, visible]);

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

  // Keep the deadline and paused time while another Arena category is open.
  // Stop UI updates while hidden; visibility restores time from the deadline.
  if (!visible) return null;

  const total = minutes * 60000;
  const percent = Math.floor(Math.max(0, Math.min(1, (total - remaining) / total)) * 100);
  const running = deadline !== null;
  const finished = started && remaining === 0;
  const button = running ? pauseLabel : finished ? restartLabel : started ? resumeLabel : startLabel;
  const seconds = Math.ceil(remaining / 1000);
  const displayTime = `${number.format(Math.floor(seconds / 60))}:${twoDigits.format(seconds % 60)}`;

  return (
    <section lang={language} dir={direction} className="card space-y-3 border border-accent/30 bg-gradient-to-br from-accent/10 via-surface to-surface" aria-labelledby="arena-cardio-timer">
      <header>
        <h2 id="arena-cardio-timer" className="flex items-center gap-2 font-display text-xl font-bold text-accent">
          <HeartPulse size={20} aria-hidden="true" /> {title}
        </h2>
        <p className="text-sm text-muted">{intro}</p>
      </header>
      <div role="group" aria-label={durationLabel} className="grid grid-cols-2 gap-2 min-[365px]:grid-cols-4">
        {durations.map(value => (
          <button key={value} type="button" className={`${minutes === value ? "btn-primary" : "btn-ghost"} min-h-11 px-2 text-sm`}
            aria-pressed={minutes === value} disabled={running} onClick={() => reset(value)}>{minutesFormat.replace("{min}", number.format(value))}</button>
        ))}
      </div>
      <div className="rounded-xl border border-accent/20 bg-black/20 p-3 text-center">
        <p role="timer" aria-label={remainingLabel} dir="ltr" className="font-display text-4xl font-bold tabular-nums text-accent">{displayTime}</p>
        <p className="text-xs text-muted" role="status">{finished ? finishedLabel : running ? runningLabel : started ? pausedLabel : readyLabel}</p>
        <div role="progressbar" aria-label={progressLabel} aria-valuenow={percent} className="mt-2 h-2 overflow-hidden rounded-full bg-accent/15">
          <div className="h-full rounded-full bg-accent motion-safe:transition-[width] motion-safe:duration-300" style={{ width: `${percent}%` }} />
        </div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <button type="button" className="btn-primary min-h-11 min-w-0 px-2 [overflow-wrap:anywhere]" onClick={startOrPause}>{running ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}<span className="min-w-0">{button}</span></button>
        <button type="button" className="btn-ghost min-h-11 min-w-11 px-2" aria-label={resetLabel} onClick={() => reset()} disabled={!started}><RotateCcw size={17} aria-hidden="true" /></button>
      </div>
      <p className="text-xs text-muted">{note} <a className="text-accent underline" href="https://www.cdc.gov/physicalactivity/basics/measuring/index.html" rel="noopener noreferrer" target="_blank">{source}</a></p>
    </section>
  );
}
