export type ArenaHistoryEntry = {id:string; completed_at:string; exercise_count:number; xp_awarded:number};
export function summarizeArenaHistory(entries: ArenaHistoryEntry[], lastSevenDays: boolean, now?:Date):
  {entries:ArenaHistoryEntry[]; exercises:number; xp:number};
export function arenaWeekDays(entries: ArenaHistoryEntry[], now?: Date):
  Array<{date: Date; workouts: number; today: boolean}>;

export function arenaWeekStart(now?: Date): Date;
