"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Trophy } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/EmptyState";
import { challengeProgress, type ChallengeEntry, type ChallengeOption, type QuestCheckin } from "@/lib/adaptiveQuests.mjs";
import { getSupabase } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";
import { useQuestDay } from "@/lib/useQuestDay";
import { CHALLENGE_COPY, challengeCardCopy } from "@/lib/challenge-copy";
import { localizeBodyQuestText } from "@/lib/bodyquest-locale-format";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";

function displayDate(date: string, language: string) {
  return new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "Europe/Berlin" }).format(new Date(date + "T12:00:00Z"));
}

export default function Page() {
  const { language, direction } = useBodyQuestLocale();
  const copy = CHALLENGE_COPY[language];
  const fmt = (text: string, values: Record<string, number | string>) => localizeBodyQuestText(language, text, values);
  const { profile, loading, error: profileError } = useProfile({ requireOnboarding: true });
  const day = useQuestDay();
  const userId = profile?.onboarding_done ? profile.id : null;
  const [catalog, setCatalog] = useState<ChallengeOption[]>([]);
  const [entries, setEntries] = useState<ChallengeEntry[]>([]);
  const [checkins, setCheckins] = useState<QuestCheckin[]>([]);
  const [waiting, setWaiting] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<"loadError" | "startError" | null>(null);
  const [note, setNote] = useState(false);
  const request = useRef(0);

  const refresh = useCallback(async () => {
    if (!userId || !day) return;
    const seq = ++request.current;
    setWaiting(true);
    setError(null);
    try {
      const sb = getSupabase();
      const [options, participation] = await Promise.all([
        sb.from("bq_challenge_catalog").select("challenge_key, title, description, days, target, published").eq("published", true).order("days").order("title"),
        sb.from("bq_challenge_entries").select("challenge_key, starts_on").eq("user_id", userId).order("starts_on", { ascending: false }),
      ]);
      if (options.error || participation.error) throw new Error("challenge catalog");
      if (seq !== request.current) return;
      const records = (participation.data ?? []) as ChallengeEntry[];
      const firstDay = records.reduce((oldest, record) => record.starts_on < oldest ? record.starts_on : oldest, day);
      // A grouped SQL view returns one row per attempt so older check-ins cannot hit the API row limit.
      const progress = await sb.rpc("bq_get_challenge_progress");
      if (progress.error) throw new Error("challenge progress");
      if (seq !== request.current) return;
      setCatalog((options.data ?? []) as ChallengeOption[]);
      setEntries(records);
      const distinct = new Set((progress.data ?? []).flatMap((record: {checked_days: string[] | null}) => record.checked_days ?? []));
      setCheckins([...distinct].filter((date): date is string => typeof date === "string" && date >= firstDay).map((date) => ({ day: date, quest_key: "" })));
    } catch {
      if (seq === request.current) setError("loadError");
    } finally {
      if (seq === request.current) setWaiting(false);
    }
  }, [day, userId]);

  useEffect(() => { void refresh(); return () => { request.current += 1; }; }, [refresh]);

  async function start(option: ChallengeOption) {
    if (busy || waiting || error) return;
    setBusy(option.challenge_key);
    setError(null);
    setNote(false);
    try {
      const result = await getSupabase().rpc("bq_start_challenge", { p_challenge_key: option.challenge_key });
      if (result.error) throw result.error;
      setNote(true);
      await refresh();
    } catch {
      setError("startError");
    } finally {
      setBusy(null);
    }
  }

  if (loading) return <p lang={language} dir={direction} className="text-muted" role="status">{copy.loading}</p>;
  if (profileError) return <p lang={language} dir={direction} className="text-red-400" role="alert">{copy.profileError}</p>;
  if (!userId) return null;

  return (
    <section lang={language} dir={direction}>
      <PageHeader title={copy.title} subtitle={copy.subtitle} />
      <div className="card mb-4 grid gap-2">
        <p>{copy.intro}</p>
        <Link href="/quests#adaptive-quests-title" className="btn-primary w-fit">{copy.daily}</Link>
      </div>
      {note && <p role="status" className="mb-3 text-accent">{copy.started}</p>}
      {error && <div role="alert" className="card mb-3 grid gap-2 text-sm"><p>{copy[error]}</p><button className="btn-ghost w-fit" type="button" onClick={() => void refresh()}>{copy.retry}</button></div>}
      {waiting ? <p className="text-muted" role="status">{copy.challengeLoading}</p> :
        !error && !catalog.length ? <EmptyState icon={Trophy} title={copy.emptyTitle} text={copy.emptyText} /> :
        !error && <div className="grid gap-3">
          {catalog.map((option) => {
            const label = challengeCardCopy(language, option);
            const attempts = entries.filter((entry) => entry.challenge_key === option.challenge_key);
            const latest = attempts[0];
            const progress = latest ? challengeProgress(option, latest, checkins, day) : null;
            const canStart = !progress || progress.remaining === 0;
            return (
              <section key={option.challenge_key} className="card grid gap-3">
                <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><Trophy size={20} className="text-accent" aria-hidden="true" /><bdi>{label.title}</bdi></h2>
                <p className="text-muted" dir="auto">{label.description}</p>
                <p className="text-sm">{fmt(copy.target, { target: option.target, days: option.days })}</p>
                {progress && latest && (
                  <div className="grid gap-2">
                    <p className="text-sm text-accent">
                      {progress.status === "completed" ? copy.completed : progress.status === "expired" ? copy.expired : fmt(copy.remaining, { days: progress.remaining })}
                      {" · "}{fmt(copy.count, { count: progress.count, target: progress.target })}
                    </p>
                    <progress className="h-2 w-full accent-current text-accent" max={progress.target} value={Math.min(progress.count, progress.target)} aria-label={fmt(copy.progress, { title: label.title })} />
                    <p className="text-xs text-muted">{fmt(copy.date, { date: displayDate(latest.starts_on, language) })}</p>
                  </div>
                )}
                {canStart && <button className="btn-primary w-fit" type="button" disabled={Boolean(busy)} onClick={() => void start(option)}>
                  {busy === option.challenge_key ? copy.starting : progress ? copy.restart : copy.start}
                </button>}
              </section>
            );
          })}
        </div>}
    </section>
  );
}
