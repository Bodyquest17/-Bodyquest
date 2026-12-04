type HistoryMission = {mission_date:string};
export function isQuestHistoryDay(value: unknown): value is string;
export function historyMonthLabel(month: string): string;
export function historyDayLabel(day: string): string;
export function questHistoryIndex<T extends HistoryMission>(missions: T[]): {days: Array<[string,T[]]>; byDate: Map<string,T[]>; months: Array<[string,string]>};
export function questMonthCells(month: string): Array<string|null>;
export function summarizeHistoryDay(missions: Array<{status:string;xp:number}>): {done:number;pending:number;rejected:number;open:number;xp:number};
export type QuestHistoryFilter = "all"|"done"|"pending"|"rejected"|"open";
export function filterQuestHistory<T extends {status: string}>(missions:T[], filter: QuestHistoryFilter): T[];
