import { isRankLevel, RANK_LADDER, rankForLevel, type BodyQuestRank } from "./ranks";
import { xpForLevel } from "./xp";

export type XpMilestone = {
  rank: BodyQuestRank;
  level: number;
  threshold: number;
  state: "current" | "reached" | "next" | "locked" | "unknown";
};

export function buildXpMilestones(totalXp: unknown, storedLevel: unknown) {
  const xp = typeof totalXp === "number" && Number.isSafeInteger(totalXp) && totalXp >= 0 ? totalXp : null;
  const level = isRankLevel(storedLevel) ? storedLevel : null;
  const rank = rankForLevel(level);
  const position = rank === null ? -1 : RANK_LADDER.findIndex((entry) => entry.name === rank);
  const milestones = RANK_LADDER.map(({ name, minLevel }, index): XpMilestone => ({
    rank: name,
    level: minLevel,
    threshold: xpForLevel(minLevel),
    state: position < 0 ? "unknown" :
      index < position ? "reached" :
      index === position ? "current" :
      index === position + 1 ? "next" : "locked",
  }));
  const current = position >= 0 ? milestones[position] : null;
  const next = position >= 0 ? milestones[position + 1] ?? null : null;
  // As in XpBar, never show competing progress if displayed XP and stored level conflict.
  // Bounds avoid re-deriving a level by iterating over arbitrary input.
  const consistent = xp !== null && level !== null && Number.isSafeInteger(xpForLevel(level + 1))
    && xp >= xpForLevel(level) && xp < xpForLevel(level + 1);
  const progress = current && next && xp !== null && consistent ? {
    remaining: next.threshold - xp,
    percent: Math.floor((xp - current.threshold) * 100 / (next.threshold - current.threshold)),
  } : null;
  return { xp, level, current, next, milestones, progress, highestRank: current !== null && next === null };
}
