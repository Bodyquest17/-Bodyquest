export type QuestFilter = "all" | "open" | "pending" | "done";
export const questFilters: Readonly<Record<QuestFilter,string>>;
export function questStatusGroup(status: unknown): Exclude<QuestFilter,"all"> | null;
export function todayQuestCounts(missions:readonly {status:unknown}[]):Record<QuestFilter,number>;
export function filterTodayQuests<T extends {status:unknown}>(missions:T[], filter:QuestFilter):T[];
