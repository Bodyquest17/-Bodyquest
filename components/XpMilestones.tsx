import Link from "next/link";
import { ArrowUpRight, Check, Download, LockKeyhole, Medal } from "lucide-react";
import { buildXpMilestones, earnedRankCard } from "@/lib/xpMilestones";

const format = new Intl.NumberFormat("de-DE");
const label = {
  current: "Aktueller Rang",
  reached: "Erreicht",
  next: "Als Nächstes",
  locked: "Offen",
  unknown: "Status unbekannt",
};

export function XpMilestones({ xp, level, badges }: { xp: unknown; level: unknown; badges?:{ earned:number; total:number } }) {
  const { xp: points, current, next, milestones, progress, highestRank } = buildXpMilestones(xp, level);
  const rankCard = earnedRankCard(current);
  return (
    <section id="xp-meilensteine" aria-labelledby="xp-milestones-title" className="card grid gap-3 scroll-mt-4 border border-accent/30">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 id="xp-milestones-title" className="flex items-center gap-2 font-display text-xl font-bold">
          <Medal className="shrink-0 text-accent" size={21} aria-hidden="true" /> XP-Meilensteine
        </h2>
        {points !== null && <span className="font-semibold tabular-nums text-accent">{format.format(points)} XP gesamt</span>}
      </div>
      {current && <div className="flex flex-wrap items-center justify-between gap-1">
        <p className="text-sm">Dein Rang: <strong>{current.rank}</strong></p>
        {rankCard&&<a href={rankCard.url} download={rankCard.file} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm text-accent underline underline-offset-4">
          <Download size={15} aria-hidden="true"/> Meine Rangkarte speichern
        </a>}
      </div>}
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
      <Link href="#halle-der-erfolge" className="inline-flex min-h-11 flex-wrap items-center gap-x-2 gap-y-0 rounded-lg border border-accent/20 px-3 text-sm text-accent">
        <span className="font-semibold underline underline-offset-4">Zu deinen Erfolgsabzeichen</span>
        {badges&&<span className="text-xs text-muted">{badges.earned} von {badges.total} freigeschaltet</span>}
      </Link>
      <details className="rounded-lg border border-accent/20 p-2.5">
        <summary className="min-h-8 cursor-pointer font-semibold">Wofür bekomme ich XP?</summary>
        <dl className="mt-2 grid gap-2 text-sm">
          <div><dt><Link href="/quests#today-quests" className="font-semibold text-accent underline underline-offset-4">Offizielle Tagesquests</Link></dt>
            <dd className="text-muted">Die jeweilige XP-Zahl steht auf der Quest. Muss ein Nachweis geprüft werden, zählen die XP erst nach Freigabe.</dd></div>
          <div><dt><Link href="/arena" className="font-semibold text-accent underline underline-offset-4">Trainings-Arena</Link></dt>
            <dd className="text-muted">Wenn dein abgeschlossenes Workout XP bringt, siehst du die gutgeschriebene Zahl im Verlauf.</dd></div>
        </dl>
        <p className="mt-2 text-xs text-muted">Der persönliche Wochenplan, die Quest der Woche und reine Übungsanleitungen bringen keine XP.</p>
      </details>
      <p className="text-xs text-muted">XP lassen dich im Rang aufsteigen. Du gibst sie dabei nicht aus.</p>
    </section>
  );
}
