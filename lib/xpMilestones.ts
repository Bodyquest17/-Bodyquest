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

const rankColors = ["#d9b677", "#e2b66e", "#d4ad8e", "#e1c38f", "#f0ca74", "#eadaaa", "#f4d284", "#f4e3ac"];

// Decorative card only: built out of fixed rank data, without name, account ID, XP or a tracker.
export function earnedRankCard(milestone: XpMilestone | null) {
  if (!milestone || (milestone.state !== "current" && milestone.state !== "reached")) return null;
  const index = RANK_LADDER.findIndex(rank => rank.name === milestone.rank);
  if (index < 0) return null;
  const rank = RANK_LADDER[index].name;
  const color = rankColors[index];
  const dots = Array.from({length:8},(_,i)=>`<circle cx="${302+i*42}" cy="415" r="6" fill="${i<=index?color:"#4c473d"}"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="500" viewBox="0 0 900 500">
  <title>BodyQuest Rangkarte: ${rank}</title><rect width="900" height="500" rx="32" fill="#141317"/>
  <rect x="28" y="28" width="844" height="444" rx="24" fill="none" stroke="${color}" stroke-width="2"/>
  <path d="M450 82l46 17v44q0 42-46 65-46-23-46-65V99z" fill="#211e1a" stroke="${color}" stroke-width="4"/>
  <circle cx="450" cy="139" r="20" fill="none" stroke="${color}" stroke-width="5"/><path d="M458 151l15 12" stroke="${color}" stroke-width="5"/>
  <g text-anchor="middle" font-family="system-ui, sans-serif"><text x="450" y="251" fill="${color}" font-size="22" letter-spacing="6">BODYQUEST</text>
  <text x="450" y="332" fill="#f5ebd6" font-size="70" font-weight="800">${rank}</text>
  <text x="450" y="370" fill="#d8cdb5" font-size="20" letter-spacing="2">RANG ERREICHT</text></g>${dots}</svg>`;
  return { file:`bodyquest-rang-${rank.toLowerCase()}.svg`, url:"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg) };
}
