"use client";

import { useRef, type ReactNode } from "react";
import type { Exercise } from "@/lib/arenaExercises";
import { workoutStepsCopy } from "@/lib/arena-workout-steps-copy";
import { localizeBodyQuestText } from "@/lib/bodyquest-locale-format";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";

export function ArenaWorkoutSteps({ exercises, busy, guidedSlug, onGuide, renderExercise }: {
  exercises: Exercise[];
  busy: boolean;
  guidedSlug: string | null;
  onGuide: (slug: string | null) => void;
  renderExercise: (exercise: Exercise) => ReactNode;
}) {
  const { language, direction } = useBodyQuestLocale();
  const [view, overview, guide, stage, progress, navigation, previous, next, last] = workoutStepsCopy[language];
  const localeAttrs = { lang: language, dir: direction };
  const buttonClass = "min-h-11 min-w-0 px-2 text-sm [overflow-wrap:anywhere]";
  const guided = guidedSlug!==null;
  const heading = useRef<HTMLHeadingElement>(null);
  const lastGuided = useRef<string|null>(null);
  const index = Math.max(0,exercises.findIndex(exercise=>exercise.slug===guidedSlug));
  const current = exercises[index];
  const number = new Intl.NumberFormat(language === "ar" ? "ar-u-nu-arab" : language);

  function go(next: number) {
    if (busy || next < 0 || next >= exercises.length) return;
    onGuide(exercises[next].slug);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }

  return <>
    {exercises.length > 1 && <div {...localeAttrs} role="group" aria-label={view} className="grid grid-cols-2 gap-2">
      <button type="button" className={`${guided ? "btn-ghost" : "btn-primary"} ${buttonClass}`} aria-pressed={!guided}
        disabled={busy} onClick={() => {lastGuided.current=guidedSlug;onGuide(null);}}><span className="min-w-0">{overview}</span></button>
      <button type="button" className={`${guided ? "btn-primary" : "btn-ghost"} ${buttonClass}`} aria-pressed={guided}
        disabled={busy} onClick={() => onGuide(guidedSlug??exercises.find(item=>item.slug===lastGuided.current)?.slug??exercises[0]?.slug??null)}><span className="min-w-0">{guide}</span></button>
    </div>}
    {!guided || !current ? exercises.map(renderExercise) : <div className="grid gap-3">
      <h3 {...localeAttrs} ref={heading} tabIndex={-1} aria-live="polite" className="scroll-mt-40 text-sm font-semibold text-accent">
        {localizeBodyQuestText(language, stage, { current: number.format(index + 1), total: number.format(exercises.length) })}
      </h3>
      <progress {...localeAttrs} className="h-2 w-full accent-[#d6ad51]" value={index + 1} max={exercises.length} aria-label={progress} />
      {renderExercise(current)}
      <nav {...localeAttrs} aria-label={navigation} className="grid grid-cols-2 gap-2">
        <button type="button" className={`btn-ghost ${buttonClass}`} disabled={busy || index === 0} onClick={() => go(index - 1)}><span className="min-w-0">{previous}</span></button>
        <button type="button" className={`btn-primary ${buttonClass}`} disabled={busy || index === exercises.length - 1} onClick={() => go(index + 1)}><span className="min-w-0">{next}</span></button>
      </nav>
      {index === exercises.length - 1 && <p {...localeAttrs} className="text-xs text-muted">{last}</p>}
    </div>}
  </>;
}
