export const RANK_LADDER = [
  { name: "Rookie", minLevel: 1, maxLevel: 5 },
  { name: "Fighter", minLevel: 6, maxLevel: 10 },
  { name: "Warrior", minLevel: 11, maxLevel: 20 },
  { name: "Elite", minLevel: 21, maxLevel: 35 },
  { name: "Champion", minLevel: 36, maxLevel: 50 },
  { name: "Titan", minLevel: 51, maxLevel: 75 },
  { name: "Legend", minLevel: 76, maxLevel: 99 },
  { name: "Immortal", minLevel: 100, maxLevel: null },
] as const;

export type BodyQuestRank = (typeof RANK_LADDER)[number]["name"];

export function isRankLevel(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 1;
}

// A rank is presentation for the supplied level, not an XP calculation.
export function rankForLevel(level: unknown): BodyQuestRank | null {
  if (!isRankLevel(level)) return null;
  return RANK_LADDER.find(({ minLevel, maxLevel }) =>
    level >= minLevel && (maxLevel === null || level <= maxLevel),
  )?.name ?? null;
}
