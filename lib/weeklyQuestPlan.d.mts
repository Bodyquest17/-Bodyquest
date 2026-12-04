import type { AdaptiveQuest, Readiness } from "./adaptiveQuests.mjs";
export type WeekActivity = "flexible" | "football" | "strength" | "recovery" | "other";
export type WeekSlot = { kind: WeekActivity; time: string; sport: string };
export const weekDays: readonly {index: number; label: string; short: string}[];
export const weekActivities: Readonly<Record<WeekActivity, string>>;
export function sanitizeQuestWeek(value?: unknown): WeekSlot[];
export function weekDayIndex(day: string): number;
export function plannedActivity(item: WeekSlot): string;
export function buildWeeklyQuests(profile: {goal_primary?: string | null; limitations?: string | null}, week: WeekSlot[], readiness: Readiness, day: string): AdaptiveQuest[];
