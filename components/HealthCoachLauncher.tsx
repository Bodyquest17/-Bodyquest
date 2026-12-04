"use client";

import { useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Bot, X } from "lucide-react";
import { HealthCoach } from "@/components/HealthLexicon";

function CoachButton() {
  const panel = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialogId = useId();
  const [open, setOpen] = useState(false);

  function show() {
    const current = panel.current;
    if (!current || current.open) return;
    current.showModal();
    setOpen(true);
  }

  return (
    <div data-bodyquest-coach-launcher>
      <button ref={trigger} type="button" onClick={show} aria-haspopup="dialog" aria-controls={dialogId} aria-expanded={open}
        aria-label="BodyQuest Health-Coach öffnen" title="Health-Coach öffnen"
        className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))] z-[35] grid h-12 w-12 place-items-center rounded-full border border-accent/70 bg-bg text-accent shadow-lg shadow-black/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-safe:transition motion-safe:hover:-translate-y-0.5 motion-safe:active:scale-95 hover:bg-surface">
        <Bot size={25} aria-hidden="true" />
      </button>
      <dialog ref={panel} id={dialogId} aria-labelledby={`${dialogId}-title`}
        onClose={() => { setOpen(false); trigger.current?.focus(); }}
        className="fixed inset-auto bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))] m-0 max-h-[calc(100dvh-6rem-env(safe-area-inset-bottom)-env(safe-area-inset-top))] w-[calc(100%-1.5rem)] max-w-[25rem] overflow-auto rounded-2xl border border-accent/40 bg-bg p-0 text-paper shadow-2xl backdrop:bg-black/50">
        <header className="sticky top-0 z-10 flex min-h-12 items-center justify-between gap-2 border-b border-accent/20 bg-bg px-3">
          <p id={`${dialogId}-title`} className="flex items-center gap-2 font-semibold text-accent"><Bot size={20} aria-hidden="true" /> BodyQuest Health-Coach</p>
          <button type="button" className="btn-ghost min-h-11 min-w-11 px-2" onClick={() => panel.current?.close()} aria-label="Health-Coach minimieren">
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <HealthCoach compact />
      </dialog>
    </div>
  );
}

export function HealthCoachLauncher() {
  const pathname = usePathname();
  return <CoachButton key={pathname} />;
}
