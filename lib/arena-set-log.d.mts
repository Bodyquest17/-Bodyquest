export type SetEntry={reps:number|null;seconds:number|null};
export type SetLog=Array<SetEntry|null>;
export function repSuggestion(target:unknown):number|null;
export function normalizeSetLog(input:unknown,count:number):SetLog;
export function appendSetLog(previous:unknown,count:number,row:unknown):SetLog;
