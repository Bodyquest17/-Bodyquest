"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import {
  HEALTH_TOPICS, healthGuide, readHealthCoachAnswer, type HealthCoachAnswer, type HealthTopic,
} from "@/lib/health-coach";

const endpoint = "/api/health/coach";
export const healthResearchClientEnabled = process.env.NEXT_PUBLIC_BODYQUEST_HEALTH_RESEARCH === "1";

export function HealthResearch() {
  const [available, setAvailable] = useState(false);
  const [topic, setTopic] = useState<HealthTopic>("recovery");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<HealthCoachAnswer | null>(null);
  const active = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!healthResearchClientEnabled) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5_000);
    // Availability carries no user data, and never starts research.
    void fetch(endpoint, { cache: "no-store", credentials: "omit", redirect: "error", signal: controller.signal })
      .then(response => { if (!controller.signal.aborted) setAvailable(response.status === 204); })
      .catch(() => undefined)
      .finally(() => window.clearTimeout(timeout));
    return () => {
      controller.abort();
      window.clearTimeout(timeout);
      active.current?.abort();
      active.current = null;
    };
  }, []);

  async function lookup() {
    if (!available || !consent || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 18_000);
    setBusy(true);
    setConsent(false);
    setResult(null);
    let next = healthGuide(topic);
    try {
      const { data: { session } } = await getSupabase().auth.getSession();
      if (!session || controller.signal.aborted) return;
      const response = await fetch(endpoint, {
        method: "POST",
        cache: "no-store",
        credentials: "omit",
        redirect: "error",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ topic, consent: true }),
        signal: controller.signal,
      });
      if (response.ok) next = readHealthCoachAnswer(await response.json()) ?? next;
    } catch { /* use the integrated topic orientation */ }
    finally {
      window.clearTimeout(timeout);
      if (active.current === controller) {
        active.current = null;
        setResult(next);
        setBusy(false);
      }
    }
  }

  if (!available) return null;
  return (
    <details className="rounded-xl border border-accent/25 bg-accent/5 px-3" data-bodyquest-health-research>
      <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-accent focus-visible:outline focus-visible:outline-accent">
        <Sparkles size={16} aria-hidden="true" className="mr-2 inline" /> Online-Recherche testen
      </summary>
      <div className="grid gap-3 pb-3" aria-busy={busy}>
        <p className="text-sm text-muted">
          Nur in der Vorschau. Die Recherche fasst allgemeine Quellen zusammen und ersetzt keine ärztliche Beratung.
        </p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Thema für die Online-Recherche">
          {(Object.keys(HEALTH_TOPICS) as HealthTopic[]).map(id => (
            <button type="button" className={`${topic === id ? "btn-primary" : "btn-ghost"} min-h-11 px-2.5 text-xs`}
              key={id} aria-pressed={topic === id} disabled={busy}
              onClick={() => { setTopic(id); setConsent(false); setResult(null); }}>
              {HEALTH_TOPICS[id].title}
            </button>
          ))}
        </div>
        <label className="flex items-start gap-2 text-sm text-muted">
          <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-accent" checked={consent} disabled={busy}
            onChange={event => setConsent(event.target.checked)} />
          Ich erlaube diese Anfrage. OpenAI erhält nur eine vorformulierte Frage zum gewählten Thema, keine Freitexte, Profil- oder Tagebuchdaten.
        </label>
        <button type="button" className="btn-primary min-h-11 justify-self-start" onClick={lookup} disabled={!consent || busy}>
          {busy ? "Quellen werden gesucht …" : "Quellen recherchieren"}
        </button>
        {result && <div className="grid gap-2 break-words rounded-xl border border-accent/20 bg-bg p-3" aria-live="polite">
          <p className="text-xs font-semibold text-accent">{result.mode === "web" ? "KI-Zusammenfassung mit Quellen" : "Online gerade nicht verfügbar · Orientierung aus BodyQuest"}</p>
          <p className="whitespace-pre-line text-sm">{result.answer.split(/(〔[1-5]〕)/g).map((part, index) => {
            const number = Number(part.match(/^〔([1-5])〕$/)?.[1]);
            const source = result.sources[number - 1];
            return source
              ? <a key={index} href={source.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"
                  className="px-0.5 font-semibold text-accent underline" aria-label={`Quelle ${number}: ${source.title}`}>[{number}]</a>
              : <span key={index}>{part}</span>;
          })}</p>
          <ul className="grid gap-1 text-xs" aria-label="Quellen">
            {result.sources.map(source => (
              <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"
                  className="text-accent underline underline-offset-2">{source.title}</a></li>
            ))}
          </ul>
        </div>}
      </div>
    </details>
  );
}
