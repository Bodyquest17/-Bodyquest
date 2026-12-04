import { healthEntries } from "./healthLexicon.mjs";

export const coachTopics = Object.freeze({
  all: "Alle",
  fitness: "Training",
  nutrition: "Ernährung",
  supplements: "Supplements",
  recovery: "Erholung",
});

const questionCopy = {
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
  soreness: "Was bedeutet Muskelkater?",
  restdays: "Was kann ich am Ruhetag machen?",
  cooldown: "Wie lasse ich ein anstrengendes Workout ausklingen?",
  sleep: "Welche Rolle spielt Schlaf bei der Regeneration?",
  "sleep-routine": "Wie finde ich eine bessere Schlafroutine?",
};

const recoveryIds = new Set(["soreness", "restdays", "cooldown", "sleep", "sleep-routine"]);
const entries = new Map(healthEntries.map(entry => [entry.id, entry]));
const questions = Object.entries(questionCopy).flatMap(([id, question]) => {
  const entry = entries.get(id);
  return entry ? [{ entry, question, topic: recoveryIds.has(id) ? "recovery" : entry.category }] : [];
});

export function getCoachQuestions(topic = "all") {
  return topic === "all" ? [...questions] : questions.filter(item => item.topic === topic);
}
