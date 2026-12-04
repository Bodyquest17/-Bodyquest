export const questFilters = Object.freeze({ all:"Alle", open:"Offen", pending:"In Prüfung", done:"Erledigt" });

export function questStatusGroup(status) {
  switch (status) {
    case "open":
    case "rejected": return "open";
    case "pending": return "pending";
    case "approved":
    case "done": return "done";
    default: return null;
  }
}

export function todayQuestCounts(missions) {
  const count = { all: missions.length, open:0, pending:0, done:0 };
  for (const mission of missions) {
    const group = questStatusGroup(mission.status);
    if (group) count[group]++;
  }
  return count;
}

export function filterTodayQuests(missions, filter) {
  return filter === "all" ? missions : missions.filter(mission => questStatusGroup(mission.status) === filter);
}
