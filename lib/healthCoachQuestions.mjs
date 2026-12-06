import { healthEntries } from "./healthLexicon.mjs";

export const coachTopics = Object.freeze({
  all: "Alle",
  fitness: "Training",
  nutrition: "Ernährung",
  supplements: "Supplements",
  recovery: "Erholung",
});

const questionCopy = {
  vita: "Was ist der Unterschied zwischen Vitamin A und Beta-Carotin?",
  vitc: "Welche Lebensmittel liefern Vitamin C?",
  vite: "Was bedeutet α-TE auf dem Vitamin-E-Etikett?",
  vitk: "Was ist Vitamin K1 oder K2?",
  bcomplex: "Was macht Vitamin B1 und B2 im Körper?",
  biotin: "Was hat Biotin mit Laboruntersuchungen zu tun?",
  potassium: "Wofür braucht der Körper Kalium?",
  selenium: "Woran erkenne ich Selen im Präparat?",
  copper: "Wo steckt Kupfer drin?",
  manganese: "Sind Mangan und Magnesium dasselbe?",
  phosphorus: "Was ist Phosphor in Lebensmitteln?",
  multilabel: "Wie vergleiche ich Multivitamin-Etiketten?",

  sucuk: "Welche Nährwerte hat Sucuk?",
  "per-100g": "Wie rechne ich Nährwerte pro 100 g auf meine Portion um?",
  "raw-cooked": "Soll ich Reis roh oder gegart wiegen?",
  "energy-density": "Was bedeutet Energiedichte?",
  "meal-prep": "Wie bewahre ich vorgekochte Mahlzeiten auf?",
  "legume-pantry": "Wie trage ich Hülsenfrüchte ins Tagebuch ein?",
  calcium: "Wo finde ich Calcium in Lebensmitteln?",
  iodine: "Was ist jodiertes Speisesalz?",
  folate: "Was ist der Unterschied zwischen Folat und Folsäure?",
  "serving-supp": "Wie viele Gramm passen in einen Scoop?",
  routine: "Wie finde ich eine Trainingsroutine, die zu mir passt?",
  progression: "Wie steigere ich mein Krafttraining?",
  failure: "Muss ich bis zum Muskelversagen trainieren?",
  "exercise-choice": "Soll ich Geräte oder freie Gewichte verwenden?",
  "sleep-quality": "Woran erkenne ich gute Schlafqualität?",
  "light-recovery": "Ist lockere Bewegung am freien Tag sinnvoll?",

  strength: "Wie steige ich ins Krafttraining ein?",
  frequency: "Wie oft sollte ich Krafttraining machen?",
  warmup: "Wie wärme ich mich vor dem Training auf?",
  breaks: "Wie lange sollte ich zwischen den Sätzen pausieren?",
  cardio: "Wie baue ich meine Ausdauer auf?",
  "cardio-intensity": "Woran merke ich, ob mein Cardio-Tempo passt?",
  everyday: "Wie bewege ich mich im Alltag mehr?",
  balanced: "Wie esse ich ausgewogen?",
  protein: "Wie bekomme ich Protein aus normalen Mahlzeiten?",
  carbs: "Was bringen Kohlenhydrate rund ums Training?",
  fiber: "Welche Lebensmittel liefern Ballaststoffe?",
  hydration: "Wann brauche ich beim Sport Elektrolyte?",
  creatine: "Was bringt Kreatin beim Krafttraining?",
  whey: "Brauche ich Whey oder IsoClear?",
  amino: "Was ist der Unterschied zwischen EAA und BCAA?",
  caffeine: "Was bringt Koffein vor dem Training?",
  betaalanine: "Was ist Beta-Alanin?",
  beet: "Kann Rote Bete beim Ausdauertraining helfen?",
  iron: "Welche Rolle spielt Eisen beim Sport?",
  omega: "Was ist der Unterschied zwischen Fischöl und Algenöl?",
  vitamind: "Wozu braucht der Körper Vitamin D?",
  magnesium: "Welche Lebensmittel liefern Magnesium?",
  maltodextrin: "Wofür ist Maltodextrin im Sportgetränk?",
  vitamins: "Brauche ich beim Training ein Multivitamin?",
  zinc: "Worauf kommt es bei Zink an?",
  b12: "Warum ist Vitamin B12 bei veganer Ernährung wichtig?",
  blackseed: "Was ist über Schwarzkümmelöl bekannt?",
  soreness: "Was bedeutet Muskelkater?",
  restdays: "Was kann ich am Ruhetag machen?",
  cooldown: "Wie lasse ich ein anstrengendes Workout ausklingen?",
  sleep: "Welche Rolle spielt Schlaf bei der Regeneration?",
  "sleep-routine": "Wie finde ich eine bessere Schlafroutine?",
};

const entries = new Map(healthEntries.map(entry => [entry.id, entry]));
const questions = Object.entries(questionCopy).flatMap(([id, question]) => {
  const entry = entries.get(id);
  return entry ? [{ entry, question, topic: entry.category }] : [];
});

const normalizeSearch = (value, expanded = false) => {
  let text = value.toLowerCase().replace(/ß/g, "ss");
  if (expanded) text = text.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue");
  return text.normalize("NFD").replace(/\p{M}/gu, "").match(/[a-z0-9]+/g) || [];
};

const searchableQuestions = questions.map(item => {
  const text = `${item.question} ${item.entry.title} ${item.entry.words}`;
  return { item, words: [...new Set([...normalizeSearch(text), ...normalizeSearch(text, true)])] };
});

export function getCoachQuestions(topic = "all", search = "") {
  const terms = normalizeSearch(search);
  return searchableQuestions
    .filter(({ item, words }) => (topic === "all" || item.topic === topic) &&
      terms.every(term => words.some(word => term.length === 1 ? word === term : word.startsWith(term))))
    .map(({ item }) => item);
}
