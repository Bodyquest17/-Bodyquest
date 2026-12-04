export type MissionPeriod = 7 | 30;
type MissionWindow = { start: string; end: string };
type MissionSummary = { confirmed: number; activeDays: number; recoveryDays: number | null };
export function missionWindow(today: string, days: MissionPeriod): MissionWindow;
export function summarizeMissions(records: unknown, count: number | null, range: MissionWindow): MissionSummary | null;
