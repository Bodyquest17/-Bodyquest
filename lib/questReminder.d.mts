export type QuestReminderSettings={enabled:boolean;weeklyEnabled:boolean;time:string;dismissedDay:string|null};
export type WeeklyQuestNotice={owner:string;day:string;title:string};
export type ReminderMission={id:string;mission_date:string;status:string};
export type ReminderLoadState="loading"|"ready"|"unavailable";
export function questReminderKey(owner:unknown):string|null;
export function sanitizeQuestReminder(value:unknown):QuestReminderSettings;
export function readQuestReminder(raw:unknown):QuestReminderSettings;
export function countOpenQuestReminders(missions:readonly ReminderMission[],day:string):number;
export function getDueQuestReminder(settings:QuestReminderSettings|null,now:Date,state:ReminderLoadState,missions:readonly ReminderMission[],weekly?:WeeklyQuestNotice|null):{day:string;count:number;weeklyTitle?:string}|null;
