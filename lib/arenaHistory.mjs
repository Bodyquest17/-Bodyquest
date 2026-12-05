export function arenaWeekStart(now = new Date()) {
  const oldest = new Date(now);
  oldest.setHours(0,0,0,0);
  oldest.setDate(oldest.getDate()-6);
  return oldest;
}

export function summarizeArenaHistory(entries, lastSevenDays, now = new Date()) {
  const oldest = arenaWeekStart(now);
  const recent = entries.filter(entry => {
    const date = new Date(entry.completed_at);
    if (!Number.isFinite(date.getTime())) return false;
    return !lastSevenDays || (+date >= +oldest && +date <= +now);
  });
  const safeCount = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
  return {
    entries: recent,
    exercises: recent.reduce((sum, entry) => sum + safeCount(entry.exercise_count), 0),
    xp: recent.reduce((sum, entry) => sum + safeCount(entry.xp_awarded), 0),
  };
}

/** Seven local calendar days, oldest first. Only the already loaded history contributes. */
export function arenaWeekDays(entries, now = new Date()) {
  const localDayKey = date => [date.getFullYear(), date.getMonth(), date.getDate()].join("-");
  const counts = new Map();
  for (const entry of summarizeArenaHistory(entries, true, now).entries) {
    const key = localDayKey(new Date(entry.completed_at));
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from({length: 7}, (_, index) => {
    const date = new Date(now);
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - 6 + index);
    return {date, workouts: counts.get(localDayKey(date)) ?? 0, today: index === 6};
  });
}
