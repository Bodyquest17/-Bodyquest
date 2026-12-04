import { Shield } from "lucide-react";
import { rankForLevel } from "@/lib/ranks";

export function RankBadge({ level }: { level: number | null | undefined }) {
  const rank = rankForLevel(level);
  if (!rank) return null;

  return (
    <span className="inline-flex max-w-full items-center gap-1.5 whitespace-nowrap rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
      <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span className="sr-only" lang="de">Rang: </span>
      <span lang="en">{rank}</span>
    </span>
  );
}
