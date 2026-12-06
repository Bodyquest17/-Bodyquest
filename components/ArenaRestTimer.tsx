"use client";

import { useEffect, useState } from "react";
import { formatRest, initialRestTimer, restTimerLeft, restPresets, toggleRestTimer, type RestTimer } from "@/lib/restTimer.mjs";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import { restTimerCopy } from "@/lib/arena-rest-timer-copy";

export function ArenaRestTimer({timer, onChange}: {timer: RestTimer; onChange: (timer: RestTimer) => void}) {
  const { language, direction } = useBodyQuestLocale();
  const [heading, remaining, duration, secondsLabel, start, pause, resume, restart, reset, ready, done] = restTimerCopy[language];
  const number = new Intl.NumberFormat(language === "ar" ? "ar-u-nu-arab" : language);

  const [now, setNow] = useState(() => Date.now());
  const left = restTimerLeft(timer, now);
  const running = timer.deadline !== null && left > 0;

  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    tick();
    const interval = window.setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [running, timer.deadline]);

  function toggle() {
    const currentTime = Date.now();
    setNow(currentTime);
    onChange(toggleRestTimer(timer, currentTime));
  }

  return (
    <section data-bodyquest-resumable-rest-timer lang={language} dir={direction} aria-labelledby="arena-rest-heading" className="space-y-3 rounded-xl border border-accent/30 bg-accent/5 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="arena-rest-heading" className="font-semibold">{heading}</h3>
        <span role="timer" aria-label={remaining} dir="ltr" className="font-display text-3xl font-bold tabular-nums text-accent">{formatRest(left).replace(/[0-9]/g, digit => number.format(Number(digit)))}</span>
      </div>
      <div role="group" aria-label={duration} className="grid grid-cols-2 gap-2 min-[360px]:grid-cols-4">
        {restPresets.map(seconds => (
          <button type="button" key={seconds} aria-pressed={timer.preset === seconds}
            disabled={running} onClick={() => onChange(initialRestTimer(seconds))}
            className={`btn min-h-11 px-2 text-sm ${timer.preset === seconds ? "btn-primary" : "btn-ghost"}`}>
            {secondsLabel.replace("{n}", number.format(seconds))}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
        <button type="button" onClick={toggle} className="btn-primary min-h-11 min-w-0 px-2 [overflow-wrap:anywhere]">
          {running ? pause : !left ? restart : left === timer.preset * 1000 ? start : resume}
        </button>
        <button type="button" onClick={() => onChange(initialRestTimer(timer.preset))} className="btn-ghost min-h-11 min-w-0 px-2 [overflow-wrap:anywhere]">{reset}</button>
      </div>
      <p role="status" className="text-sm text-muted">{left === 0 ? done : ready}</p>
    </section>
  );
}
