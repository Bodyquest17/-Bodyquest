import { isQuestHistoryDay } from "./questHistoryCalendar.mjs";
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export const ARCHIVE_PAGE_SIZE = 60;
export function buildOlderQuestFilter(row) {
  if (!isQuestHistoryDay(row?.mission_date) || typeof row?.id !== "string" || !uuid.test(row.id)) return null;
  const { mission_date: date, id } = row;
  return `mission_date.lt.${date},and(mission_date.eq.${date},id.lt.${id})`;
}
export function archivePage(rows) {
  const page = rows.slice(0, ARCHIVE_PAGE_SIZE);
  const cursor = rows.length > ARCHIVE_PAGE_SIZE ? buildOlderQuestFilter(page.at(-1)) : null;
  if (rows.length > ARCHIVE_PAGE_SIZE && !cursor) throw new Error("Invalid archive cursor");
  return { page, cursor };
}
export function mergeQuestArchive(current, next) {
  const ids = new Set(current.map(row => row.id));
  return [...current, ...next.filter(row => {
    if (ids.has(row.id)) return false;
    ids.add(row.id);
    return true;
  })];
}
