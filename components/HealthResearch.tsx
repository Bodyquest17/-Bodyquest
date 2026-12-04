"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { HEALTH_TOPICS, healthGuide, type HealthCoachAnswer, type HealthTopic } from "@/lib/health-coach";

export default function HealthResearch() {
  const [topic, setTopic] = useState<HealthTopic>("recovery");
  const [online, setOnline] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<HealthCoachAnswer | null>(null);
  const [status, setStatus] = useState("");
  const displayed = result ?? healthGuide(topic);
  async function lookup() {
    if (!online || busy) return;
    setStatus("");
    setBusy(true);
    try {
      const { data: { session } } = await getSupabase().auth.getSession();
      if (!session) throw new Error();
      const response = await fetch("/api/health/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + session.access_token },
        body: JSON.stringify({ topic, consent: true }),
        signal: AbortSignal.timeout(16000),
      });
      if (!response.ok) throw new Error();
      const answer = await response.json() as HealthCoachAnswer;
      setResult(answer);
      if (answer.mode === "guide") setStatus("Online-Recherche gerade nicht verfügbar. Du siehst die integrierte Orientierung.");
    } catch {
      setResult(healthGuide(topic));
      setStatus("Online-Recherche gerade nicht verfügbar. Du siehst die integrierte Orientierung.");
    } finally { setBusy(false); }
  }
  return (
    <section className="card grid gap-3" aria-labelledby="health-coach-heading">
      <h2 className="flex items-center gap-2 text-xl font-semibold" id="health-coach-heading"><Sparkles className="text-accent" /> Health-Coach</h2>
      <p className="text-sm text-muted">Praktische Orientierung für Ernährung, Training und Erholung. Der Coach stellt keine Diagnosen und ersetzt keine Behandlung.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Thema wählen">
        {(Object.keys(HEALTH_TOPICS) as HealthTopic[]).map(key => (
          <button type="button" className={topic === key ? "btn-primary" : "btn-ghost"} key={key} aria-pressed={topic === key} disabled={busy}
            onClick={() => { setTopic(key); setResult(null); setStatus(""); }}>
            {HEALTH_TOPICS[key].title}
          </button>
        ))}
      </div>
      <div className="grid gap-2 rounded-xl border border-white/10 bg-white/5 p-3" aria-live="polite">
        <p className="text-xs font-semibold text-accent">{displayed.mode === "web" ? "KI-Recherche mit Quellen" : "Integrierte Orientierung"}</p>
        <p className="whitespace-pre-line break-words text-sm">{displayed.answer.split(/(〔\d〕)/).map((part, i) => {
          const index = Number(part.match(/^〔(\d)〕$/)?.[1]);
          const source = displayed.sources[index - 1];
          return source ? <a key={i} href={source.url} target="_blank" rel="noopener noreferrer" className="text-accent underline" aria-label={"Quelle " + index + ": " + source.title}>[{index}]</a> : <span key={i}>{part}</span>;
        })}</p>
        {displayed.sources.length > 0 && <ul className="grid gap-1 text-xs">
          {displayed.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer" className="text-accent underline">{source.title}</a></li>)}
        </ul>}
      </div>
      <label className="flex items-start gap-2 text-sm text-muted">
        <input type="checkbox" className="mt-1" checked={online} disabled={busy} onChange={event => {
          setOnline(event.target.checked);
          if (!event.target.checked) { setResult(null); setStatus(""); }
        }} />
        Ich erlaube die Online-Recherche. Nur das ausgewählte Thema wird an OpenAI gesendet, keine Profildaten und keine Tagebucheinträge.
      </label>
      <button type="button" className="btn-primary justify-self-start" onClick={lookup} disabled={!online || busy}>{busy ? "Quellen werden gesucht …" : "Mit KI recherchieren"}</button>
      {status && <p className="text-sm text-muted" role="status">{status}</p>}
      <details className="rounded-xl border border-white/10 p-3 text-sm">
        <summary className="cursor-pointer font-semibold">Ich habe Beschwerden. Was jetzt?</summary>
        <p className="mt-2 text-muted">Bei akuten, lebensbedrohlichen Beschwerden wie starker Atemnot oder Brustschmerzen: <a className="text-accent underline" href="tel:112">112</a> in Deutschland. Dauern Beschwerden an, werden sie stärker oder treten sie beim Training auf, lass sie ärztlich abklären, statt weiterzutrainieren. Für dringende, nicht lebensbedrohliche Beschwerden außerhalb der Sprechzeiten: <a href="tel:116117" className="text-accent underline">116117</a> in Deutschland. <a href="https://gesund.bund.de/notfallnummern/" target="_blank" rel="noopener noreferrer" className="text-accent underline">Offizielle Notfallnummern</a></p>
      </details>
    </section>
  );
}
