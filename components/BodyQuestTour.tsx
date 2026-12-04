"use client";

import { useState } from "react";
import Link from "next/link";
import { Activity, Heart, Moon, Sparkles } from "lucide-react";
import { Logo } from "@/components/Logo";
import { RankBadge } from "@/components/RankBadge";
import { BODYQUEST_MOTTO } from "@/lib/bodyquest-brand";
import { buildAdaptiveQuests, type Readiness } from "@/lib/adaptiveQuests.mjs";

const goalOptions = [
  ["muskelaufbau", "Muskeln aufbauen"],
  ["ausdauer", "Ausdauer verbessern"],
  ["allgemein", "Aktiver im Alltag"],
] as const;
const readinessOptions = [
  ["ready", "Fit"],
  ["easy", "Wenig Energie"],
  ["rest", "Ruhetag"],
] as const;

export function BodyQuestTour() {
  const [goal, setGoal] = useState("muskelaufbau");
  const [readiness, setReadiness] = useState<Readiness>("ready");
  const quests = buildAdaptiveQuests({
    goal_primary: goal, days_per_week: 3, minutes_per_session: 15,
    fitness_level: "Einsteiger",
  }, readiness, "2026-12-04");

  return (
    <main lang="de" className="mx-auto max-w-4xl px-4 py-8 sm:px-8 sm:py-12">
      <header className="mb-9 flex flex-wrap items-center justify-between gap-4">
        <Logo size="md" />
        <Link href="/" className="btn-ghost">Zur Startseite</Link>
      </header>
      <section className="mb-8 rounded-3xl border border-accent/30 bg-surface px-5 py-7 sm:px-9 sm:py-10" aria-labelledby="tour-title">
        <p className="mb-3 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-accent">
          <Sparkles aria-hidden="true" size={16} /> Vorschau ohne Konto
        </p>
        <h1 id="tour-title" className="font-display text-3xl font-extrabold text-paper sm:text-5xl">
          Probier deine Tagesquests aus
        </h1>
        <p className="mt-4 max-w-xl text-muted">
          Ändere das Ziel oder die Tagesform und sieh, wie BodyQuest die Missionen anpasst.
          Alles hier sind Beispiele. Es wird nichts gespeichert und du sammelst keine XP.
        </p>
      </section>

      <section aria-labelledby="tour-options" className="mb-8 grid gap-5 rounded-2xl border border-accent/20 bg-surface p-5 sm:grid-cols-2 sm:p-6">
        <h2 className="sr-only" id="tour-options">Beispielprofil anpassen</h2>
        <label className="grid gap-2 self-start text-sm font-semibold text-paper">
          Trainingsziel
          <select value={goal} onChange={(event) => setGoal(event.target.value)} className="field">
            {goalOptions.map(([value, name]) => <option value={value} key={value}>{name}</option>)}
          </select>
        </label>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-paper">Tagesform</legend>
          <div className="flex flex-wrap gap-2">
            {readinessOptions.map(([value, name]) => (
              <button key={value} type="button" aria-pressed={readiness === value}
                className={readiness === value ? "btn-primary" : "btn-ghost"}
                onClick={() => setReadiness(value)}>{name}</button>
            ))}
          </div>
        </fieldset>
      </section>

      <section aria-live="polite" aria-labelledby="tour-quests">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 id="tour-quests" className="font-display text-2xl font-bold text-paper">Deine Beispielmissionen</h2>
          <span className="inline-flex items-center gap-2 text-sm text-muted">Beispielrang <RankBadge level={6} /></span>
        </div>
        <ul className="grid gap-3 sm:grid-cols-3">
          {quests.map((quest) => {
            const Icon = quest.key === "food" ? Heart : ["recovery", "pause"].includes(quest.key) ? Moon : Activity;
            return (
              <li key={quest.key} className="rounded-2xl border border-accent/20 bg-surface p-5">
                <Icon className="mb-3 text-accent" aria-hidden="true" size={20} />
                <h3 className="mb-2 font-semibold text-paper">{quest.title}</h3>
                <p className="text-sm leading-relaxed text-muted">{quest.detail}</p>
              </li>
            );
          })}
        </ul>
      </section>
      <footer lang="en" className="pt-8 text-sm font-bold tracking-widest text-accent">{BODYQUEST_MOTTO}</footer>
    </main>
  );
}
