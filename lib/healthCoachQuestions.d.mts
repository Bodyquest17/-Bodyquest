import type { HealthEntry } from "./healthLexicon.mjs";
export type CoachTopic = "all" | "fitness" | "nutrition" | "supplements" | "recovery";
export const coachTopics: Readonly<Record<CoachTopic, string>>;
export function getCoachQuestions(topic?: CoachTopic): Array<{entry: HealthEntry; question: string; topic: Exclude<CoachTopic, "all">}>;
