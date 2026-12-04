"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { buildAdaptiveQuests, type Readiness } from "@/lib/adaptiveQuests.mjs";
import { getSupabase } from "@/lib/supabase";
import { goalLabel } from "@/lib/goals";
import type { Profile } from "@/lib/useProfile";
import { useQuestDay } from "@/lib/useQuestDay";

const modes: { key: Readiness; title: string }[] = [
  { key: "ready", title: "Fit" },
  { key: "easy", title: "Wenig Energie" },
  { key: "rest", title: "Pause / Beschwerden" },
];

export function AdaptiveQuestPanel({ profile }: { profile: Profile }) {
  const day = useQuestDay();
  // Readiness and profile limitations only shape the plan in memory, never go to an AI or the database.
  const [readiness, setReadiness] = useState<{ day: string; mode: Readiness } | null>(null);
  const selectedMode = readiness?.day === day ? readiness.mode : null;
  const [done, setDone] = useState<{day: string; keys: string[]} | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [readSeq, setReadSeq] = useState(0);

  const refresh = useCallback(async () => {
    if (!day) return;
    setLoading(true);
    setError("");
    try {
      const result = await getSupabase().from("bq_quest_checkins").select("quest_key").eq("user_id", profile.id).eq("day", day);
      if (result.error) {
        setDone(null);
        setUnavailable(true);
      } else {
        setDone({ day, keys: (result.data ?? []).map(({ quest_key }) => quest_key as string) });
        setUnavailable(false);
      }
    } catch {
      setDone(null);
      setUnavailable(true);
    } finally {
      setLoading(false);
    }
  }, [day, profile.id]);

  useEffect(() => { void refresh(); }, [refresh, readSeq]);

  async function checkIn(key: string) {
    if (busy || loading || unavailable || !day) return;
    setBusy(key);
    setError("");
    try {
      const { error: saveError } = await getSupabase().rpc("bq_check_in_quest", { p_day: day, p_quest_key: key });
      if (saveError) throw saveError;
      setDone((current) => ({ day, keys: [...new Set([...(current?.day === day ? current.keys : []), key])] }));
    } catch {
      setError("Der Quest konnte nicht gespeichert werden. Prüfe deine Verbindung und versuch es erneut.");
    } finally {
      setBusy(null);
    }
  }

  const quests = day ? buildAdaptiveQuests(profile, selectedMode ?? "easy", day) : [];
  const checked = done?.day === day ? done.keys : [];
  return (
    <section className="card mb-5 grid gap-4" aria-labelledby="adaptive-quests-title">
      <div>
        <p className="mb-1 flex items-center gap-2 text-sm text-accent"><Sparkles size={16} aria-hidden="true" /> Dein Tagesplan</p>
        <h2 id="adaptive-quests-title" className="font-display text-2xl font-bold">Heute für dich</h2>
        <p className="mt-1 text-sm text-muted">Ziel: {goalLabel(profile.goal_primary)}. Die Empfehlungen wechseln täglich und zählen für deine persönlichen Challenges, nicht für XP.</p>
      </div>
      <fieldset className="grid gap-2" disabled={!day || Boolean(busy)}>
        <legend className="mb-2 font-semibold">Wie fühlst du dich heute?</legend>
        <div className="flex flex-wrap gap-2">
          {modes.map(({ key, title }) => (
            <button type="button" className={selectedMode === key ? "btn-primary" : "btn-ghost"} key={key} aria-pressed={selectedMode === key}
              onClick={() => setReadiness({ day, mode: key })}>{title}</button>
          ))}
        </div>
        {!selectedMode && <p className="text-sm text-muted">Bis zu deinem Check-in zeigen wir dir nur leichte Vorschläge.</p>}
        <p className="text-xs text-muted">Gespeichert werden deine erledigten Quests, nicht deine Antwort zum Befinden.</p>
      </fieldset>
      {unavailable && !loading && (
        <div className="rounded-xl border border-accent/30 p-3 text-sm text-muted" role="status">
          Vorschläge sind verfügbar. Der Speicher für persönliche Quests ist derzeit nicht erreichbar.
          <button type="button" className="btn-ghost mt-2" onClick={() => setReadSeq((value) => value + 1)}>Erneut versuchen</button>
        </div>
      )}
      {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
      <ul className="grid gap-2">
        {quests.map((quest) => {
          const complete = checked.includes(quest.key);
          return (
            <li className="rounded-xl border border-accent/20 p-3" key={quest.key}>
              <h3 className="font-semibold">{quest.title}</h3>
              <p className="mt-1 text-sm text-muted">{quest.detail}</p>
              {complete ? <p className="mt-2 flex items-center gap-1 text-sm text-accent"><Check size={16} aria-hidden="true" /> Erledigt</p> :
                <button className="btn-ghost mt-2" type="button" onClick={() => void checkIn(quest.key)} disabled={loading || unavailable || Boolean(busy) || !day || !done}>
                  {busy === quest.key ? "Speichert …" : "Als erledigt markieren"}
                </button>
              }
            </li>
          );
        })}
      </ul>
      <Link href="/challenges" className="btn-primary w-fit">Zu meinen Challenges</Link>
    </section>
  );
}
