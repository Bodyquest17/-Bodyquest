export type HydrationSettings = { enabled:boolean; time:string; dismissed:string|null };
export function isReminderTime(value:unknown):value is string;
export function localReminderDay(date:Date):string;
export function hydrationIsDue(settings:HydrationSettings|null,now:Date):boolean;
export function hydrationCalendar(time:string,now:Date,uid:string):string|null;
