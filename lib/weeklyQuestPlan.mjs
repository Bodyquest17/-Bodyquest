import { buildAdaptiveQuests } from "./adaptiveQuests.mjs";

const days = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
export const weekDays = Object.freeze(days.map((label, index) => ({ index, label, short: label.slice(0, 2) })));
export const weekActivities = Object.freeze({
  flexible: "Noch offen", football: "Fußball", strength: "Krafttraining", recovery: "Erholung", other: "Andere Sportart",
});

export function sanitizeQuestWeek(value) {
  return days.map((_, index) => {
    const item = Array.isArray(value) ? value[index] : null;
    const kind = typeof item?.kind === "string" && Object.hasOwn(weekActivities, item.kind) ? item.kind : "flexible";
    const active = kind === "football" || kind === "strength" || kind === "other";
    const time = active && typeof item?.time === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(item.time) ? item.time : "";
    const sport = kind === "other" && typeof item?.sport === "string" ? item.sport.trim().slice(0, 30) : "";
    return { kind, time, sport };
  });
}
export function weekDayIndex(day) {
  return (new Date(day + "T12:00:00Z").getUTCDay() + 6) % 7;
}
export function plannedActivity(item) {
  return item.kind === "other" && item.sport ? item.sport : weekActivities[item.kind];
}
export function buildWeeklyQuests(profile, week, readiness, day) {
  const schedule = sanitizeQuestWeek(week);
  const index = weekDayIndex(day);
  const current = schedule[index];
  const [base, food, recovery] = buildAdaptiveQuests(profile, readiness, day);
  if (!current || base.key === "pause") return [base, food, recovery];
  const goal = profile.goal_primary;
  const light = readiness !== "ready";
  const label = plannedActivity(current);
  const event = current.time ? label + " um " + current.time : label;
  let today;
  if (current.kind === "recovery") {
    today = { key: "week-rest", title: "Dein geplanter Ruhetag", detail: "Heute brauchst du kein zusätzliches Training. Halte den Ruhetag frei und bereite in Ruhe deine nächste geplante Einheit vor." };
  } else if (current.kind === "flexible") {
    today = { key: "week-flexible", title: "Deinen nächsten Termin planen", detail: "Heute ist nichts fest eingetragen. Plane eine machbare Einheit für dein Ziel oder lass den Tag bewusst frei." };
  } else if (light) {
    today = { key: "week-light", title: "Heute ruhig bleiben", detail: event + " steht im Plan. Wenn du dich platt fühlst, verkürze deine vertraute Einheit oder lass sie aus. Kein zusätzliches Workout." };
  } else if (current.kind === "football") {
    const focus = goal === "ausdauer"
      ? "Achte im gewohnten Training auf dein Tempo und nutze vorgesehene Pausen."
      : goal === "kraft" || goal === "muskelaufbau"
        ? "Heute hat Fußball Vorrang. Lass schweres Krafttraining für die Beine weg."
        : "Wähle für deine übliche Einheit einen Technikfokus, zum Beispiel die Ballannahme.";
    today = { key: "week-football", title: "Fußball hat Vorrang", detail: event + ": " + focus + " Kein Extra-Workout nötig." };
  } else if (current.kind === "strength") {
    const focus = goal === "muskelaufbau" || goal === "kraft"
      ? "Notiere Gewicht und saubere Wiederholungen einer vertrauten Übung. Kein Zusatzsatz nötig."
      : goal === "ausdauer" || goal === "leistung"
        ? "Mach deine gewohnte Einheit kontrolliert und lass Reserven für deine nächste Sporteinheit."
        : "Achte bei einer vertrauten Übung auf ruhige, saubere Wiederholungen statt auf mehr Gewicht.";
    const footballTomorrow = schedule[(index + 1) % 7].kind === "football";
    today = { key: "week-strength", title: "Dein Krafttag", detail: event + ": " + focus + (footballTomorrow ? " Morgen ist Fußball. Plane heute kein zusätzliches hartes Beintraining ein." : "") };
  } else {
    today = { key: "week-other", title: label + " ist heute dran", detail: event + ": Such dir innerhalb deiner gewohnten Einheit einen Schwerpunkt. " +
      (goal === "ausdauer" ? "Achte auf ein gut kontrollierbares Tempo." : "Achte auf einen vertrauten Bewegungsablauf.") + " Kein zusätzliches Workout." };
  }
  return [today, food, recovery];
}
