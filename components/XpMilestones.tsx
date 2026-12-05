import { ArrowUpRight, Check, LockKeyhole, Medal } from "lucide-react";
import { buildXpMilestones } from "@/lib/xpMilestones";

const format = new Intl.NumberFormat("de-DE");
const label = {
  current: "Aktueller Rang",
  reached: "Erreicht",
  next: "Als Nächstes",
  locked: "Offen",
  unknown: "Status unbekannt",
};

export function XpMilestones({ xp, level }: { xp: unknown; level: unknown }) {
  const { xp: points, current, next, milestones, progress, highestRank } = buildXpMilestones(xp, level);
  return (
    <section id="xp-meilensteine" aria-labelledby="xp-milestones-title" className="card grid gap-3 scroll-mt-4 border border-accent/30">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 id="xp-milestones-title" className="flex items-center gap-2 font-display text-xl font-bold">
          <Medal className="shrink-0 text-accent" size={21} aria-hidden="true" /> XP-Meilensteine
        </h2>
        {points !== null && <span className="font-semibold tabular-nums text-accent">{format.format(points)} XP gesamt</span>}
      </div>
      {current && <p className="text-sm">Dein Rang: <strong>{current.rank}</strong></p>}
      {next && <div className="grid gap-2 rounded-xl border border-accent/20 bg-accent/5 p-3">
        <p className="flex items-center gap-1.5 font-semibold">
          <ArrowUpRight className="shrink-0 text-accent" size={17} aria-hidden="true" /> Nächster Rang: {next.rank}
        </p>
        <p className="text-sm text-muted">Ab Level {next.level} · {format.format(next.threshold)} XP gesamt</p>
        {progress ? <>
          <div className="h-2 overflow-hidden rounded-full bg-bg" role="progressbar"
            aria-label={`XP-Fortschritt bis Rang ${next.rank}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent}>
            <div className="h-full rounded-full bg-accent" style={{ width: `${progress.percent}%` }} />
          </div>
          <p className="text-xs font-semibold text-accent">Noch {format.format(progress.remaining)} XP</p>
        </> : <p className="text-xs text-muted">Verbleibende XP derzeit nicht berechenbar.</p>}
      </div>}
      {highestRank && <p className="rounded-xl border border-accent/20 bg-accent/5 p-3 text-sm font-semibold">Höchsten BodyQuest-Rang erreicht.</p>}
      {!current && <p className="text-sm text-muted">Dein Rang konnte noch nicht angezeigt werden.</p>}
      <details className="rounded-lg border border-accent/20 p-2.5">
        <summary className="min-h-8 cursor-pointer font-semibold">Alle Rang-Meilensteine</summary>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {milestones.map(({ rank, level: unlock, threshold, state }) => {
            const Icon = state === "current" || state === "reached" ? Check : state === "next" ? ArrowUpRight : LockKeyhole;
            return <li key={rank} className="flex min-w-0 items-start gap-2 rounded-lg bg-white/5 p-2.5">
              <Icon size={16} aria-hidden="true" className={`mt-0.5 shrink-0 ${state === "locked" || state === "unknown" ? "text-muted" : "text-accent"}`} />
              <div className="min-w-0">
                <p className="font-semibold">{rank} <span className="text-xs font-normal text-muted">· {label[state]}</span></p>
                <p className="text-xs text-muted">Level {unlock} · {format.format(threshold)} XP</p>
              </div>
            </li>;
          })}
        </ul>
      </details>
      <p className="text-xs text-muted">Die Ränge zeigen deinen Fortschritt. XP werden hier weder ausgegeben noch verändert.</p>
    </section>
  );
}
