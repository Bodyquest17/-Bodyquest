"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { QuestHistorySlider, type HistoryMission } from "@/components/QuestHistorySlider";
import { ARCHIVE_PAGE_SIZE, archivePage, mergeQuestArchive } from "@/lib/questArchive.mjs";
import { getSupabase } from "@/lib/supabase";
import {useBodyQuestLocale} from "@/lib/use-bodyquest-locale";
import {QUEST_ARCHIVE_COPY,QUEST_HISTORY_COPY} from "@/lib/quest-history-locale";

export function QuestHistoryArchive({ ownerId, beforeDate }: {ownerId:string;beforeDate:string}) {
  const {language,direction}=useBodyQuestLocale();
  const [title]=QUEST_HISTORY_COPY[language];
  const [initialLoad,initialError,retry,loadOlder,loaded,end,olderError,retryOlder,more]=QUEST_ARCHIVE_COPY[language];
  const numbers=new Intl.NumberFormat(language==="ar"?"ar-u-nu-arab":language);
  const currentRequest = useRef<AbortController|null>(null);
  const [rows, setRows] = useState<HistoryMission[]>([]);
  const [cursor, setCursor] = useState<string|null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const load = useCallback(async (older: string|null) => {
    if (currentRequest.current) return;
    const controller = new AbortController();
    currentRequest.current = controller;
    setLoading(true);
    setError(false);
    try {
      let query = getSupabase().from("daily_missions")
        .select("id,mission_date,title,status,xp").eq("user_id", ownerId).lt("mission_date", beforeDate)
        .order("mission_date", {ascending:false}).order("id", {ascending:false})
        .limit(ARCHIVE_PAGE_SIZE+1).abortSignal(controller.signal);
      if (older) query = query.or(older);
      const response = await query;
      if (controller.signal.aborted) return;
      if (response.error || !Array.isArray(response.data)) throw new Error("History query failed");
      const {page, cursor: next} = archivePage(response.data as HistoryMission[]);
      setRows(current => older ? mergeQuestArchive(current, page) : page);
      setCursor(next);
      setInitialized(true);
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      if (currentRequest.current === controller) {
        currentRequest.current = null;
        setLoading(false);
      }
    }
  }, [ownerId,beforeDate]);

  useEffect(() => {
    void load(null);
    return () => {
      currentRequest.current?.abort();
      currentRequest.current = null;
    };
  }, [load]);

  if (!initialized) return (
    <section id="quest-history" className="card mt-8 min-w-0 scroll-m-4 space-y-3" aria-labelledby="archive-loading" lang={language} dir={direction}>
      <h2 id="archive-loading" className="font-display text-2xl font-semibold">{title}</h2>
      {error ? <>
        <p role="alert" className="text-sm text-muted">{initialError}</p>
        <button type="button" className="btn-ghost min-h-11" onClick={() => void load(null)}>{retry}</button>
      </> : <p role="status" className="text-sm text-muted">{initialLoad}</p>}
    </section>
  );
  return (
    <>
      <QuestHistorySlider missions={rows} />
      {rows.length > 0 && <div className="mt-3 grid gap-2 text-sm" lang={language} dir={direction} data-bodyquest-history-pagination>
        <p role="status" className="text-muted">{loading ? loadOlder : loaded.replace("{count}",numbers.format(rows.length))+(cursor?".":" · "+end)}</p>
        {error && <p role="alert" className="text-muted">{olderError}</p>}
        {cursor && <button type="button" className="btn-ghost min-h-11 justify-self-start px-3" disabled={loading} onClick={() => void load(cursor)}>
          {error ? retryOlder : more}
        </button>}
      </div>}
    </>
  );
}
