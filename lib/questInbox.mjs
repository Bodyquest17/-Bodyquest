import { isQuestHistoryDay } from "./questHistoryCalendar.mjs";
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
export const INBOX_LIMIT = 60;
export const questInboxLabels = Object.freeze({
  pending:"Nachweis in Prüfung",
  approved:"Nachweis angenommen",
  rejected:"Nachweis abgelehnt",
  done:"Mission abgeschlossen",
});
export function questInboxKey(owner) {
  return typeof owner === "string" && uuid.test(owner) ? `bodyquest-quest-inbox-v1:${owner.toLowerCase()}` : null;
}
export function questInboxItems(rows) {
  if (!Array.isArray(rows)) return [];
  const found = new Set();
  return rows.flatMap(row => {
    if (!row || typeof row.id !== "string" || !uuid.test(row.id) ||
        !isQuestHistoryDay(row.mission_date) || typeof row.status !== "string" || !Object.hasOwn(questInboxLabels, row.status) ||
        typeof row.title !== "string" || !row.title.trim() || found.has(row.id)) return [];
    found.add(row.id);
    return [{id:row.id,status:row.status,day:row.mission_date,title:row.title.trim().slice(0,160)}];
  }).slice(0,INBOX_LIMIT);
}
export function readQuestInboxSeen(raw) {
  try {
    const value = JSON.parse(raw ?? "null");
    if (!value || Array.isArray(value) || typeof value !== "object") return {};
    return Object.fromEntries(Object.entries(value).filter(([id,status]) =>
      uuid.test(id) && typeof status === "string" && Object.hasOwn(questInboxLabels,status)
    ).slice(0,INBOX_LIMIT));
  } catch { return {}; }
}
export function updateQuestInboxSeen(previous, current, marked = []) {
  const newlyRead = new Set(marked);
  return Object.fromEntries(current.filter(item =>
    newlyRead.has(item.id) || previous[item.id] === item.status
  ).map(item => [item.id,item.status]));
}

// Filters combine without affecting the cached or server-side mission records.
export function filterQuestInbox(items, seen, status = "all", unreadOnly = false) {
  const scoped = status === "all" ? items : items.filter(item => item.status === status);
  const unread = scoped.filter(item => seen[item.id] !== item.status);
  return { visible: unreadOnly ? unread : scoped, unread };
}
