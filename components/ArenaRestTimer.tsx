"use client";

import { useEffect, useState } from "react";
import { formatRest, remainingRest, restPresets } from "@/lib/restTimer.mjs";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import { restTimerCopy } from "@/lib/arena-rest-timer-copy";

type Timer = { preset: number; left: number; deadline: number | null };
const initial = (preset: number): Timer => ({ preset, left: preset * 1000, deadline: null });

export function ArenaRestTimer() {
  const { language, direction } = useBodyQuestLocale();
  const [heading, remaining, duration, secondsLabel, start, pause, resume, restart, reset, ready, done] = restTimerCopy[language];
  const number = new Intl.NumberFormat(language === "ar" ? "ar-u-nu-arab" : language);

  const [timer, setTimer] = useState<Timer>(() => initial(60));

  useEffect(() => {
    if (timer.deadline === null) return;
    const deadline = timer.deadline;
    const tick = () => {
      const left = remainingRest(deadline, Date.now());
      setTimer(current => current.deadline === deadline
        ? { ...current, left, deadline: left ? deadline : null }
        : current);
    };
    const interval = window.setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [timer.deadline]);

  function toggle() {
    const now = Date.now();
    setTimer(current => {
      if (current.deadline !== null) {
        return { ...current, left: remainingRest(current.deadline, now), deadline: null };
      }
      const left = current.left || current.preset * 1000;
      return { ...current, left, deadline: now + left };
    });
  }

  return (
    <section lang={language} dir={direction} aria-labelledby="arena-rest-heading" className="space-y-3 rounded-xl border border-accent/30 bg-accent/5 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="arena-rest-heading" className="font-semibold">{heading}</h3>
        <span role="timer" aria-label={remaining} dir="ltr" className="font-display text-3xl font-bold tabular-nums text-accent">{formatRest(timer.left).replace(/[0-9]/g, digit => number.format(Number(digit)))}</span>
      </div>
      <div role="group" aria-label={duration} className="grid grid-cols-2 gap-2 min-[360px]:grid-cols-4">
        {restPresets.map(seconds => (
          <button type="button" key={seconds} aria-pressed={timer.preset === seconds}
            disabled={timer.deadline !== null} onClick={() => setTimer(initial(seconds))}
            className={`btn min-h-11 px-2 text-sm ${timer.preset === seconds ? "btn-primary" : "btn-ghost"}`}>
            {secondsLabel.replace("{n}", number.format(seconds))}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
        <button type="button" onClick={toggle} className="btn-primary min-h-11 min-w-0 px-2 [overflow-wrap:anywhere]">
          {timer.deadline !== null ? pause : !timer.left ? restart : timer.left === timer.preset * 1000 ? start : resume}
        </button>
        <button type="button" onClick={() => setTimer(initial(timer.preset))} className="btn-ghost min-h-11 min-w-0 px-2 [overflow-wrap:anywhere]">{reset}</button>
      </div>
      <p role="status" className="text-sm text-muted">{timer.left === 0 ? done : ready}</p>
    </section>
  );
}
