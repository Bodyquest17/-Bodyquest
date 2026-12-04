export function summarizeArenaHistory(entries, lastSevenDays, now = new Date()) {
  const oldest = new Date(now);
  oldest.setHours(0,0,0,0);
  oldest.setDate(oldest.getDate()-6);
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
