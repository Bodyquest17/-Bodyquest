export type SetEntry={reps:number|null;seconds:number|null;weightKg?:number};
export type SetLog=Array<SetEntry|null>;
export function repSuggestion(target:unknown):number|null;
export function normalizeSetLog(input:unknown,count:number):SetLog;
export function appendSetLog(previous:unknown,count:number,row:unknown):SetLog;
export function normalizeSetDigits(value:string):string;
export function parseSetWeight(value:unknown):number|null;
export function replaceSetLog(previous:unknown,count:number,index:number,row:SetEntry):SetLog;
export function finishArenaSet(activeSlug:string|null,slug:string,count:number,previous:unknown,row:SetEntry,preset:number,now:number):
  {count:number;log:SetLog;rest:{preset:number;left:number;deadline:number}}|null;
