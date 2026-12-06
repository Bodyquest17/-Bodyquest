export const INBOX_LIMIT: number;
export type QuestInboxStatus = "pending"|"approved"|"rejected"|"done";
export type QuestInboxItem = {id:string;status:QuestInboxStatus;day:string;title:string};
export type QuestInboxSeen = Partial<Record<string,QuestInboxStatus>>;
export const questInboxLabels: Readonly<Record<QuestInboxStatus,string>>;
export function questInboxKey(owner: unknown): string|null;
export function questInboxItems(rows: unknown): QuestInboxItem[];
export function readQuestInboxSeen(raw: string|null): QuestInboxSeen;
export function updateQuestInboxSeen(previous:QuestInboxSeen,current:QuestInboxItem[],marked?:string[]): QuestInboxSeen;

export function filterQuestInbox(items:QuestInboxItem[],seen:QuestInboxSeen,status?:"all"|QuestInboxStatus,unreadOnly?:boolean):{visible:QuestInboxItem[];unread:QuestInboxItem[]};
