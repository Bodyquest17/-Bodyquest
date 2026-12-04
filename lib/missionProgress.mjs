const MS_PER_DAY = 86_400_000;
const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
const completed = new Set(["approved", "done"]);
const statuses = new Set(["open", "pending", "rejected", ...completed]);
const knownCategories = new Set(["kraft", "cardio", "ernaehrung", "regeneration", "disziplin"]);

export function missionWindow(today, days) {
  const end = dayToEpoch(today);
  return { start: new Date(end - (days - 1) * MS_PER_DAY).toISOString().slice(0, 10), end: today };
}

function dayToEpoch(day) {
  if (!dayPattern.test(day)) throw new Error("Invalid mission date");
  const parsed = Date.parse(day + "T00:00:00Z");
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString().slice(0, 10) !== day) throw new Error("Invalid mission date");
  return parsed;
}

export function summarizeMissions(records, count, range) {
  if (!Array.isArray(records) || count === null || records.length !== count) return null;
  const ids = new Set();
  const active = new Set();
  const recovery = new Set();
  let confirmed = 0;
  let unknownRecovery = false;
  for (const row of records) {
    if (!row || typeof row.id !== "string" || !row.id || ids.has(row.id)
      || typeof row.mission_date !== "string" || !dayPattern.test(row.mission_date)
      || row.mission_date < range.start || row.mission_date > range.end
      || !statuses.has(row.status)) return null;
    ids.add(row.id);
    try { dayToEpoch(row.mission_date); } catch { return null; }
    if (!completed.has(row.status)) continue;
    confirmed += 1;
    active.add(row.mission_date);
    if (row.category === "regeneration") recovery.add(row.mission_date);
    else if (!knownCategories.has(row.category)) unknownRecovery = true;
  }
  return { confirmed, activeDays: active.size, recoveryDays: unknownRecovery ? null : recovery.size };
}
