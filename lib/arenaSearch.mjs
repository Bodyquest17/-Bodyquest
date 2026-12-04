const aliases = [
  [/liegestutz|push ?ups?/, "liegestuetz pushup pushups"],
  [/kniebeug|squats?/, "kniebeugen squat squats"],
  [/ausfallschritt|lunges?/, "ausfallschritt ausfallschritte lunge lunges"],
  [/unterarmstutz/, "unterarmstuetz plank frontplank"],
  [/seitstutz|side plank/, "seitstuetz side plank sideplank"],
  [/bankdruck|bench press/, "bankdruecken bench press"],
  [/kreuzheb|deadlift/, "kreuzheben deadlift"],
  [/glute bridge/, "beckenheben hufte heben huefte"],
  [/rudern|rows?/, "rudern row rows"],
];
function normalize(value) {
  return String(value ?? "").toLowerCase().replace(/ß/g, "ss").normalize("NFD")
    .replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function matchesArenaExercise(item, query) {
  const words = normalize(query).split(" ").filter(Boolean);
  if (!words.length) return true;
  if (typeof item.slug==="string"&&normalize(query)===normalize(item.slug)) return true;
  const name = normalize(item.name);
  const related = aliases.flatMap(([cue, terms]) => cue.test(name) ? [terms] : []);
  const category = {bodyweight:"zuhause daheim bodyweight",gym:"gym fitnessstudio",cardio:"cardio ausdauer"}[item.category] ?? item.category;
  const gear = /eigengewicht|kein gerat|ohne gerat/.test(normalize(item.equipment)) ? "ohne gerate ohne geraete" : "";
  const fields = [name, item.muscle, item.equipment, item.difficulty, category, gear, ...related];
  const haystack = normalize(fields.join(" "));
  return words.every(word => haystack.includes(word) || haystack.includes(word.replace(/([aou])e/g, "$1")));
}
