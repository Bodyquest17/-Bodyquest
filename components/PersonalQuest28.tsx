"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { questDay } from "@/lib/adaptiveQuests.mjs";
import { normalizeQuest28, quest28StorageKey, quest28View, recordQuest28, startQuest28, type Quest28Choice, type Quest28Record } from "@/lib/quest28.mjs";

import { QUEST28_COPY, quest28Text } from "@/lib/quest28-copy";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";

function readQuest(key: string) {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try { return normalizeQuest28(JSON.parse(raw)); } catch { return null; }
}

export function PersonalQuest28({ owner }: { owner: string }) {
  const key = quest28StorageKey(owner);
  const { language, direction } = useBodyQuestLocale();
  const { copy, choices, phases } = QUEST28_COPY[language];
  const format = new Intl.NumberFormat(language === "ar" ? "ar-u-nu-arab" : language);
  const number = (n: number) => format.format(n);
  const ordinal = (template: string, n: number) => quest28Text(template, { n: number(n) });
  const [record, setRecord] = useState<Quest28Record | null>(null);
  const [today, setToday] = useState("");
  const [week, setWeek] = useState<number | null>(null);
  const [canStore, setCanStore] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    function refresh() {
      setToday(questDay());
      try { setRecord(readQuest(key)); setCanStore(true); }
      catch { setCanStore(false); setRecord(null); }
    }
    function sync(event: StorageEvent) { if (event.key === key || event.key === null) refresh(); }
    refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", sync);
    document.addEventListener("visibilitychange", refresh);
    const interval = window.setInterval(() => setToday(questDay()), 60_000);
    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", sync);
      document.removeEventListener("visibilitychange", refresh);
      window.clearInterval(interval);
    };
  }, [key]);

  function change(action: "start" | "clear" | "entry", choice: Quest28Choice | null = null) {
    setSaveFailed(false);
    try {
      const current = readQuest(key);
      const now = questDay();
      const next = action === "clear" ? null : action === "start" ? current ?? startQuest28(now) :
        current ? recordQuest28(current, now, choice) : null;
      if (next) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
      setRecord(next);
      setToday(now);
      setConfirmClear(false);
      if (action !== "entry") setWeek(null);
    } catch { setSaveFailed(true); }
  }

  const view = record && today ? quest28View(record, today) : null;
  const activeWeek = week ?? view?.week ?? 0;
  const [phase, hint] = phases[activeWeek];
  const entry = view && view.index !== null ? record?.entries[view.index] : null;

  return <section className="card my-5" data-quest28 lang={language} dir={direction} aria-labelledby="quest28-title">
    <details>
      <summary className="min-h-11 cursor-pointer py-2 font-semibold text-accent">
        <h2 id="quest28-title" className="inline">{copy.title}</h2>
        {view && <span className="ms-2 text-xs font-normal text-muted">{quest28Text(copy.shortCount, { done: number(view.completed) })}</span>}
      </summary>
      <div className="mt-2 space-y-3">
        <p className="text-sm text-muted">{copy.summary}</p>
        <p className="text-xs text-muted">{copy.privacy}</p>
        {today && !canStore && <p className="text-sm text-muted">{copy.unavailable}</p>}
        {today && canStore && !record && <button type="button" className="btn-primary min-h-11 w-full" onClick={() => change("start")}>{copy.start}</button>}
        {record && view && <>
          <p role="status" className="text-sm text-accent">{quest28Text(copy.count, { done: number(view.completed) })}{view.ended ? ` · ${copy.ended}` : ""}</p>
          <progress className="h-2 w-full accent-[#d6ad51]" value={view.completed} max={28} aria-label={copy.progress} />
          <div className="grid grid-cols-4 gap-1" role="group" aria-label={copy.weeks}>
            {phases.map((_, index) => <button key={index} type="button" className={index === activeWeek ? "btn-primary min-h-11 min-w-0 break-words px-1 text-xs" : "btn-ghost min-h-11 min-w-0 break-words px-1 text-xs"}
              aria-pressed={index === activeWeek} onClick={() => setWeek(index)}><span className="min-w-0 [overflow-wrap:anywhere]">{ordinal(copy.week, index + 1)}</span></button>)}
          </div>
          <div className="rounded-lg border border-accent/20 p-3">
            <h3 className="font-semibold">{phase}</h3>
            <p className="mt-1 text-sm text-muted">{hint}</p>
            <ol className="mt-3 grid grid-cols-7 gap-1" aria-label={ordinal(copy.days, activeWeek + 1)}>
              {Array.from({ length: 7 }, (_, j) => {
                const index = activeWeek * 7 + j;
                const current = index === view.index;
                const marked = (view.ended || (view.index !== null && index <= view.index)) ? record.entries[index] : null;
                return <li key={index} aria-current={current ? "date" : undefined} aria-label={quest28Text(copy.day, { n: number(index + 1), state: marked ? choices[marked] : copy.empty })}
                  className={`grid h-8 place-items-center rounded border text-xs ${current ? "border-accent text-accent" : "border-white/10 text-muted"}`}>
                  {marked ? <Check size={15} aria-hidden="true" /> : <span aria-hidden="true">{number(index + 1)}</span>}
                </li>;
              })}
            </ol>
          </div>
          {view.index !== null && <div className="space-y-2">
            <p className="text-sm font-semibold">{ordinal(copy.prompt, view.index + 1)}</p>
            <div className="grid grid-cols-3 gap-1" role="group" aria-label={copy.today}>
              {(Object.keys(choices) as Quest28Choice[]).map((id) => <button type="button" key={id}
                className={entry === id ? "btn-primary min-h-11 min-w-0 break-words px-1 text-xs" : "btn-ghost min-h-11 min-w-0 break-words px-1 text-xs"}
                aria-pressed={entry === id} onClick={() => change("entry", id)}><span className="min-w-0 [overflow-wrap:anywhere]">{choices[id]}</span></button>)}
            </div>
            {entry && <button type="button" className="btn-ghost min-h-11 text-xs" onClick={() => change("entry")}>{copy.undo}</button>}
          </div>}
          {view.ended && <p className="text-sm text-muted">{copy.reflection}</p>}
          {confirmClear ? <div className="space-y-2">
            <p className="text-sm">{copy.confirm}</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className="btn-ghost min-h-11 min-w-0 px-2 text-sm" onClick={() => setConfirmClear(false)}><span className="min-w-0 [overflow-wrap:anywhere]">{copy.keep}</span></button>
              <button type="button" className="btn-ghost min-h-11 min-w-0 px-2 text-sm" onClick={() => change("clear")}><span className="min-w-0 [overflow-wrap:anywhere]">{copy.remove}</span></button>
            </div>
          </div> : <button type="button" className="btn-ghost min-h-11 text-xs" onClick={() => setConfirmClear(true)}>{copy.reset}</button>}
        </>}
        {saveFailed && <p role="alert" className="text-sm text-red-400">{copy.error}</p>}
      </div>
    </details>
  </section>;
}
