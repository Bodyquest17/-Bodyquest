const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;
const byMonth = new Intl.DateTimeFormat("de-DE", {month:"long", year:"numeric", timeZone:"UTC"});
const byDay = new Intl.DateTimeFormat("de-DE", {weekday:"long", day:"numeric", month:"long", year:"numeric", timeZone:"UTC"});
const utcDate = day => new Date(day + "T12:00:00Z");
export function isQuestHistoryDay(value) {
  if (typeof value !== "string" || !dayPattern.test(value)) return false;
  const date = utcDate(value);
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0,10) === value;
}
export function historyMonthLabel(month) {
  return byMonth.format(utcDate(month + "-01"));
}
export function historyDayLabel(day) {
  return byDay.format(utcDate(day));
}
export function questHistoryIndex(missions) {
  const byDate = new Map();
  for (const mission of missions) {
    if (!isQuestHistoryDay(mission.mission_date)) continue;
    const day = byDate.get(mission.mission_date);
    if (day) day.push(mission);
    else byDate.set(mission.mission_date, [mission]);
  }
  const days = [...byDate.entries()].sort(([a],[b]) => b.localeCompare(a));
  const months = new Map();
  for (const [day] of days) {
    const month = day.slice(0,7);
    if (!months.has(month)) months.set(month, day);
  }
  return { days, byDate, months: [...months] };
}
export function questMonthCells(month) {
  if (!monthPattern.test(month)) return [];
  const first = utcDate(month + "-01");
  const leading = (first.getUTCDay()+6)%7;
  const last = new Date(first);
  last.setUTCMonth(last.getUTCMonth()+1,0);
  const numberOfDays = last.getUTCDate();
  const length = Math.ceil((leading + numberOfDays)/7)*7;
  return Array.from({length}, (_, index) => {
    const day = index-leading+1;
    return day >= 1 && day <= numberOfDays ? month + "-" + String(day).padStart(2,"0") : null;
  });
}
function historyGroup(status) {
  switch (status) {
    case "approved":
    case "done": return "done";
    case "pending": return "pending";
    case "rejected": return "rejected";
    default: return "open";
  }
}

export function filterQuestHistory(missions, filter) {
  return filter === "all" ? missions : missions.filter(mission => historyGroup(mission.status) === filter);
}

export function summarizeHistoryDay(missions) {
  return missions.reduce((totals, mission) => {
    const group = historyGroup(mission.status);
    totals[group]++;
    if (group === "done" && typeof mission.xp === "number" && Number.isFinite(mission.xp) && mission.xp > 0) totals.xp += mission.xp;
    return totals;
  }, {done:0,pending:0,rejected:0,open:0,xp:0});
}
