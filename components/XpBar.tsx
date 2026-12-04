import { isRankLevel } from "@/lib/ranks";
import { levelProgress } from "@/lib/xp";

export function XpBar({ xp, level: storedLevel }: { xp: number; level?: number | null }) {
  const xpKnown = Number.isSafeInteger(xp) && xp >= 0;
  const xpProgress = xpKnown ? levelProgress(xp) : null;
  const level = isRankLevel(storedLevel) ? storedLevel : xpProgress?.level;
  // Do not display a competing level or an inconsistent bar while XP and level differ.
  const progress = xpProgress?.level === level ? xpProgress : null;

  return (
    <section className="card" aria-label="Level-Fortschritt">
      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-sm text-muted">Aktuelles Level</p>
          <p className="font-display text-6xl font-extrabold leading-none text-accent">{level ?? "–"}</p>
        </div>
        <div className="text-right text-sm text-muted">
          <p className="font-display text-2xl font-bold text-paper">{xpKnown ? xp.toLocaleString("de-DE") : "–"} XP</p>
          {progress && <p>noch {(progress.needed - progress.inLevel).toLocaleString("de-DE")} XP bis Level {progress.level + 1}</p>}
        </div>
      </div>
      {progress ? (
        <div
          className="mt-4 h-3 overflow-hidden rounded-full bg-bg"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.percent}
          aria-label={`${progress.percent} Prozent bis zum nächsten Level`}
        >
          <div className="h-full rounded-full bg-accent motion-safe:transition-[width] motion-safe:duration-700" style={{ width: `${progress.percent}%` }} />
        </div>
      ) : <p className="mt-4 text-xs text-muted">XP-Fortschritt derzeit nicht verfügbar.</p>}
    </section>
  );
}
