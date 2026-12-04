const berlinDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });

export function questDay(date = new Date()) {
  const values = Object.fromEntries(berlinDay.formatToParts(date).map(({ type, value }) => [type, value]));
  return [values.year, values.month, values.day].join("-");
}

export function dayDistance(first, last) {
  return Math.round((Date.parse(last + "T00:00:00Z") - Date.parse(first + "T00:00:00Z")) / 86_400_000);
}

export function challengeProgress(option, challenge, checkins, today) {
  const count = new Set(checkins.filter((entry) => entry.day <= today && dayDistance(challenge.starts_on, entry.day) >= 0 && dayDistance(challenge.starts_on, entry.day) < option.days).map((entry) => entry.day)).size;
  const remaining = Math.max(0, option.days - dayDistance(challenge.starts_on, today));
  return { ...option, count, remaining, status: count >= option.target ? "completed" : remaining ? "active" : "expired" };
}

const progress = {
  muscle: [
    ["Saubere Wiederholungen", "Führe in deiner üblichen Einheit einen vertrauten Satz kontrolliert aus. Lass deutliche Wiederholungsreserven."],
    ["Technik vor Gewicht", "Achte bei einer bekannten Übung bewusst auf deinen stabilen Start und eine gleichmäßige Bewegung."],
    ["Trainingsnotiz", "Halte nach deiner normalen Einheit Gewicht, Wiederholungen und Gefühl bei einer vertrauten Übung fest."],
    ["Gezielte Steigerung", "Vergleiche deine letzten zwei Einheiten. Plane eine kleine Steigerung nur dort, wo die Technik stabil war."],
  ],
  endurance: [
    ["Sprechtempo", "Wähle vertraute Bewegung in einem Tempo, in dem du noch ganze Sätze sprechen kannst."],
    ["Gleichmäßig bleiben", "Plane eine vertraute kurze Ausdauerrunde und halte das Tempo bis zum Schluss ruhig."],
    ["Bewegungsroutine", "Wähle heute eine bekannte Bewegung wie Gehen oder Radfahren, die sich gut in deinen Alltag einfügt."],
    ["Rhythmus finden", "Wenn eine Ausdauereinheit im Plan steht, beginne locker und steigere nur bis zu einem gut kontrollierbaren Tempo."],
  ],
  balance: [
    ["Aktive Pause", "Nutze eine kurze Pause für eine Bewegung, die du gut kennst und die angenehm bleibt."],
    ["Planbarer Alltag", "Such dir eine konkrete Lücke für deine nächste geplante Bewegungseinheit und trage sie ein."],
    ["Dein Rhythmus", "Wähle eine vertraute Alltagsaktivität und mach sie heute bewusst statt auf Zeit."],
    ["Machbar planen", "Notiere, welche Aktivität diese Woche gut lief und wo du dir die nächste Einheit leichter machen kannst."],
  ],
  sport: [
    ["Ein Fokus für deine Technik", "Wähle in der nächsten vorgesehenen Einheit genau einen Technikschwerpunkt, statt mehr Tempo zu erzwingen."],
    ["Koordination vor Tempo", "Übe einen vertrauten Bewegungsablauf in deiner geplanten Einheit langsam und kontrolliert."],
    ["Dein Trainingsfeedback", "Notiere nach der vertrauten Einheit eine gelungene Aktion und einen Punkt für die nächste Einheit."],
    ["Eine saubere Wiederholung", "Achte bei einer vertrauten Sportbewegung darauf, dass der Ablauf auch bei ruhigem Tempo stabil bleibt."],
  ],
};
const check = [
  ["Regeneration einplanen", "Plane eine ungestörte Pause und schau, ob heute weniger Belastung sinnvoll ist."],
  ["Hürde kleiner machen", "Schreib einen konkreten Plan für morgen: Was, wann und wo?" ],
  ["Abendroutine", "Lege vorab fest, wann heute für dich ein guter Zeitpunkt zum Abschalten ist."],
  ["Zeit statt Druck", "Notiere, welcher kleine Schritt heute realistisch ist. Ein Ruhetag darf Teil deines Plans sein."],
];
const nutrition = [
  ["Mahlzeit vorausplanen", "Plane eine alltagstaugliche Mahlzeit mit Lebensmitteln, die du verträgst und magst."],
  ["Verträgliche Proteinquelle", "Überlege, welche gut verträgliche Proteinquelle zu einer ohnehin geplanten Mahlzeit passt."],
  ["Einkauf vereinfachen", "Notiere zwei gut verträgliche Lebensmittel, mit denen deine nächste Mahlzeit leichter gelingt."],
  ["Mit Genuss essen", "Block dir heute einen ruhigen Moment für eine Mahlzeit. Du musst nichts abwiegen oder tracken."],
];

function group(goal) {
  if (["muskelaufbau", "kraft"].includes(goal)) return "muscle";
  if (["ausdauer"].includes(goal)) return "endurance";
  if (goal === "leistung") return "sport";
  return "balance";
}

function rotate(options, dayIndex, offset = 0) {
  const index = ((dayIndex + offset) % options.length + options.length) % options.length;
  return options[index];
}

function task(key, copy, detail) {
  return { key, title: copy[0], detail: detail ? copy[1] + " " + detail : copy[1] };
}

export function buildAdaptiveQuests(profile, readiness, day) {
  const goal = profile.goal_primary ?? "allgemein";
  const family = group(goal);
  const dayIndex = dayDistance("2020-01-01", day);
  const dailyVariant = dayIndex + [...goal].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  const recovery = task("recovery", rotate(check, dailyVariant));
  const nutritionFocus = goal === "abnehmen" || goal === "definieren"
    ? ["Zusammensetzung statt Verzicht", "Überlege, wie eine gewohnte, gut verträgliche Mahlzeit dich länger satt und zufrieden machen kann."]
    : goal === "gewicht_halten"
      ? ["Routine beibehalten", "Plane eine Mahlzeit so, wie sie sich für dich im Alltag bereits bewährt hat."]
      : nutrition[1];
  const food = task("food", rotate([nutrition[0], nutritionFocus, nutrition[2], nutrition[3]], dailyVariant, family === "muscle" ? 1 : 0));
  const limitations = typeof profile.limitations === "string" && !/^(?:\s*|keine(?: einschränkungen)?[.!]?|nein[.!]?|n\/a|none)$/i.test(profile.limitations.trim());
  if (readiness === "rest" || limitations) {
    return [task("pause", ["Belastung auslassen", "Heute keine Trainings-Challenge. Mach eine echte Pause; bei neuen, anhaltenden oder stärkeren Beschwerden hol dir fachlichen Rat."]), recovery, food];
  }
  if (readiness !== "ready") {
    return [task("light", ["Kleine Alltagsroutine", "Wenn du dich wohl und beschwerdefrei fühlst, nimm dir bis zu fünf Minuten für lockere, vertraute Bewegung. Alternativ lass die Bewegung aus und plane deine nächste passende Einheit."]), food, recovery];
  }
  const limits = Math.max(5, Math.min(Number(profile.minutes_per_session) || 15, 20));
  const weeklyDays = Math.min(7, Math.max(1, Math.trunc(Number(profile.days_per_week) || 3)));
  const weekIndex = ((dayIndex % 7) + 7) % 7;
  const activeToday = Math.floor(((weekIndex + 1) * weeklyDays) / 7) > Math.floor((weekIndex * weeklyDays) / 7);
  const newer = /anfänger|beginner|einsteiger/i.test(profile.fitness_level ?? "");
  const duration = Math.min(limits, newer ? 10 : 20);
  const main = activeToday
    ? task("move-" + family, rotate(progress[family], dayIndex, dailyVariant % 3), "Bis zu " + duration + " Min. innerhalb deiner geplanten Einheit, nicht zusätzlich. Bei Beschwerden abbrechen.")
    : task("plan-" + family, ["Kein Extra-Workout nötig", "Plane deine nächste vertraute Einheit für dein Ziel. Wenn du bereits Training vorgesehen hast, bleib bei deinem üblichen Ablauf."]);
  return [main, food, recovery];
}
