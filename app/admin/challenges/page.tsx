"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { PageHeader } from "@/components/PageHeader";
import type { ChallengeOption } from "@/lib/adaptiveQuests.mjs";
import { getSupabase } from "@/lib/supabase";
import { useProfile } from "@/lib/useProfile";

export default function Page() {
  const { user, loading } = useProfile();
  const userId = user?.id;
  const [rights, setRights] = useState<"loading" | "yes" | "no" | "unavailable">("loading");
  const [options, setOptions] = useState<ChallengeOption[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [days, setDays] = useState(7);
  const [target, setTarget] = useState(5);
  const [busy, setBusy] = useState(false);
  const [publishKey, setPublishKey] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!userId) return;
    try {
      const sb = getSupabase();
      const access = await sb.rpc("bq_can_manage_challenges");
      if (access.error) throw access.error;
      if (access.data !== true) { setRights("no"); return; }
      const result = await sb.from("bq_challenge_catalog").select("challenge_key, title, description, days, target, published").order("created_at", { ascending: false });
      if (result.error) throw result.error;
      setOptions((result.data ?? []) as ChallengeOption[]);
      setRights("yes");
    } catch {
      setRights("unavailable");
    }
  }, [userId]);

  useEffect(() => { void refresh(); }, [refresh]);

  async function createDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || rights !== "yes") return;
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    if (cleanTitle.length < 3 || cleanDescription.length < 10 || !Number.isInteger(target) || target < 1 || target > days) {
      setError("Prüfe Titel, Beschreibung und Anzahl der Quest-Tage.");
      return;
    }
    setBusy(true);
    setError("");
    setNote("");
    try {
      const result = await getSupabase().from("bq_challenge_catalog").insert({
        challenge_key: crypto.randomUUID(),
        title: cleanTitle,
        description: cleanDescription,
        days,
        target,
      });
      if (result.error) throw result.error;
      setNote("Entwurf gespeichert. Er ist für Mitglieder noch nicht sichtbar.");
      setTitle("");
      setDescription("");
      await refresh();
    } catch {
      setError("Entwurf konnte nicht gespeichert werden.");
    } finally {
      setBusy(false);
    }
  }

  async function publish(key: string) {
    if (busy || rights !== "yes" || publishKey !== key) return;
    setBusy(true);
    setError("");
    setNote("");
    try {
      const result = await getSupabase().from("bq_challenge_catalog")
        .update({ published: true }).eq("challenge_key", key).eq("published", false).select("challenge_key").single();
      if (result.error) throw result.error;
      setPublishKey(null);
      setNote("Challenge veröffentlicht.");
      await refresh();
    } catch {
      setError("Veröffentlichung fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Challenges verwalten" subtitle="Neue Challenges als Entwurf vorbereiten und einzeln veröffentlichen." />
      {(loading || (userId && rights === "loading")) && <p className="text-muted" role="status">Zugriff wird geprüft …</p>}
      {!loading && (!userId || rights === "no") && <p className="text-muted">Für diese Seite ist eine Admin-Freigabe erforderlich.</p>}
      {rights === "unavailable" && <div role="alert" className="card grid gap-2"><p>Challenge-Verwaltung nicht verfügbar.</p><button className="btn-ghost w-fit" type="button" onClick={() => void refresh()}>Erneut versuchen</button></div>}
      {rights === "yes" && (
        <div className="grid gap-4">
          {note && <p role="status" className="text-accent">{note}</p>}
          {error && <p role="alert" className="text-red-400">{error}</p>}
          <form onSubmit={createDraft} className="card grid gap-3">
            <h2 className="font-display text-2xl font-semibold">Neuer Entwurf</h2>
            <label className="grid gap-1">Titel
              <input className="min-h-11 rounded-xl border border-accent/40 bg-bg px-3" required minLength={3} maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label className="grid gap-1">Beschreibung
              <textarea className="rounded-xl border border-accent/40 bg-bg p-3" rows={3} required minLength={10} maxLength={400} value={description} onChange={(e) => setDescription(e.target.value)} />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1">Dauer
                <select className="min-h-11 rounded-xl border border-accent/40 bg-bg px-3" value={days} onChange={(e) => { const length = Number(e.target.value); setDays(length); setTarget(Math.min(length, target)); }}>
                  <option value={7}>7 Tage</option><option value={14}>14 Tage</option><option value={30}>30 Tage</option>
                </select>
              </label>
              <label className="grid gap-1">Benötigte Quest-Tage
                <input className="min-h-11 rounded-xl border border-accent/40 bg-bg px-3" type="number" min={1} max={days} step={1} required value={Number.isNaN(target) ? "" : target} onChange={(e) => setTarget(e.target.valueAsNumber)} />
              </label>
            </div>
            <button type="submit" className="btn-primary w-fit" disabled={busy}>Entwurf speichern</button>
          </form>
          {options.map((option) => (
            <section key={option.challenge_key} className="card grid gap-2">
              <h2 className="font-display text-xl font-semibold">{option.title}</h2>
              <p className="text-sm text-muted">{option.description}</p>
              <p className="text-sm">{option.target} von {option.days} Tagen · {option.published ? "Veröffentlicht" : "Entwurf"}</p>
              {!option.published && (publishKey === option.challenge_key ? (
                <div className="grid gap-2">
                  <p className="text-sm">Nach der Veröffentlichung können Mitglieder starten. Die Regeln bleiben dann unverändert.</p>
                  <div className="flex flex-wrap gap-2">
                    <button className="btn-primary" type="button" disabled={busy} onClick={() => void publish(option.challenge_key)}>Jetzt veröffentlichen</button>
                    <button className="btn-ghost" type="button" disabled={busy} onClick={() => setPublishKey(null)}>Abbrechen</button>
                  </div>
                </div>
              ) : <button className="btn-ghost w-fit" type="button" disabled={busy} onClick={() => setPublishKey(option.challenge_key)}>Veröffentlichung vorbereiten</button>)}
            </section>
          ))}
        </div>
      )}
    </>
  );
}
