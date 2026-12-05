"use client";

import { useRef, useState, type ReactNode } from "react";
import type { Exercise } from "@/lib/arenaExercises";

export function ArenaWorkoutSteps({ exercises, busy, renderExercise }: {
  exercises: Exercise[];
  busy: boolean;
  renderExercise: (exercise: Exercise) => ReactNode;
}) {
  const [guided, setGuided] = useState(false);
  const [step, setStep] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const index = Math.min(step, exercises.length - 1);
  const current = exercises[index];

  function go(next: number) {
    if (busy || next < 0 || next >= exercises.length) return;
    setStep(next);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }

  return <>
    {exercises.length > 1 && <div role="group" aria-label="Workout-Ansicht" className="grid grid-cols-2 gap-2">
      <button type="button" className={guided ? "btn-ghost min-h-11" : "btn-primary min-h-11"} aria-pressed={!guided}
        disabled={busy} onClick={() => setGuided(false)}>Übersicht</button>
      <button type="button" className={guided ? "btn-primary min-h-11" : "btn-ghost min-h-11"} aria-pressed={guided}
        disabled={busy} onClick={() => setGuided(true)}>Schritt für Schritt</button>
    </div>}
    {!guided || !current ? exercises.map(renderExercise) : <div className="grid gap-3">
      <h3 ref={heading} tabIndex={-1} aria-live="polite" className="text-sm font-semibold text-accent">
        Übung {index + 1} von {exercises.length}
      </h3>
      <progress className="h-2 w-full accent-[#d6ad51]" value={index + 1} max={exercises.length} aria-label="Position im Workout" />
      {renderExercise(current)}
      <nav aria-label="Übung wechseln" className="grid grid-cols-2 gap-2">
        <button type="button" className="btn-ghost min-h-11" disabled={busy || index === 0} onClick={() => go(index - 1)}>Vorherige Übung</button>
        <button type="button" className="btn-primary min-h-11" disabled={busy || index === exercises.length - 1} onClick={() => go(index + 1)}>Nächste Übung</button>
      </nav>
      {index === exercises.length - 1 && <p className="text-xs text-muted">Letzte Übung. Du kannst dein Workout unten speichern, sobald du fertig bist.</p>}
    </div>}
  </>;
}
