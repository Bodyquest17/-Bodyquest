import { dayDistance } from "./adaptiveQuests.mjs";

export const quest28Phases = Object.freeze([
  { name: "Ankommen", hint: "Such dir einen passenden Zeitpunkt für Bewegung. Auch ein Spaziergang oder bewusstes Erholen zählt." },
  { name: "Rhythmus finden", hint: "Wiederhole etwas, das letzte Woche gut gepasst hat. Plane freie Tage genauso bewusst wie Sporttage." },
  { name: "Dranbleiben", hint: "Halte deine Routine machbar. An vollen Tagen reicht es, den nächsten Schritt vorzubereiten." },
  { name: "Mitnehmen", hint: "Überleg dir am Ende der Woche, welche Gewohnheit du nach der Quest beibehalten möchtest." },
]);
export const quest28Choices = Object.freeze({ movement:"Bewegt", preparation:"Vorbereitet", rest:"Erholt" });

export function quest28StorageKey(owner) {
  return `bodyquest:quest28:v1:${encodeURIComponent(owner)}`;
}
function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value + "T00:00:00Z");
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}
function isChoice(value) {
  return typeof value === "string" && Object.hasOwn(quest28Choices, value);
}
export function normalizeQuest28(value) {
  if (value?.version !== 1 || !validDate(value.start)) return null;
  const entries = Array.from({ length: 28 }, (_, i) =>
    Array.isArray(value.entries) && isChoice(value.entries[i]) ? value.entries[i] : null);
  return { version: 1, start: value.start, entries };
}
export function startQuest28(today) {
  return normalizeQuest28({ version: 1, start: today });
}
export function quest28View(record, today) {
  if (!validDate(today)) throw new TypeError("Invalid quest date");
  const elapsed = dayDistance(record.start, today);
  const index = elapsed >= 0 && elapsed < 28 ? elapsed : null;
  const week = Math.max(0, Math.min(3, Math.floor(elapsed / 7)));
  const seen = Math.min(28, Math.max(0, elapsed + 1));
  return { index, week, ended: elapsed >= 28, completed: record.entries.slice(0, seen).filter(Boolean).length };
}
export function recordQuest28(record, today, choice) {
  if (choice !== null && !isChoice(choice)) return record;
  const { index } = quest28View(record, today);
  if (index === null || record.entries[index] === choice) return record;
  const entries = record.entries.slice();
  entries[index] = choice;
  return { ...record, entries };
}
