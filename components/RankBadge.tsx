import { leaderboardRankName } from "@/lib/leaderboard-locale";
import type { HomeLanguage } from "@/lib/home-locale";
import { Shield } from "lucide-react";
import { rankForLevel } from "@/lib/ranks";

export function RankBadge({ level, accessibleRankLabel="Rang:", language }: { level: number | null | undefined; accessibleRankLabel?:string; language?:HomeLanguage }) {
  const rank = rankForLevel(level);
  if (!rank) return null;

  return (
    <span className="inline-flex max-w-full items-center gap-1.5 whitespace-nowrap rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
      <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="sr-only" lang={language??"de"}>{accessibleRankLabel} </span>
      <span lang={language&&language!=="de"?language:"en"}>{language?leaderboardRankName(language,rank):rank}</span>
    </span>
  );
}
