export type ArenaHistoryEntry = {id:string; completed_at:string; exercise_count:number; xp_awarded:number};
export function summarizeArenaHistory(entries: ArenaHistoryEntry[], lastSevenDays: boolean, now?:Date):
  {entries:ArenaHistoryEntry[]; exercises:number; xp:number};
