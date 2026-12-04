const dge = "https://www.dge.de/wissenschaft/stellungnahmen-und-positionspapiere/";
const evidence = {
  performance: ["NIH Office of Dietary Supplements · Sport-Supplements", "https://ods.od.nih.gov/factsheets/ExerciseandAthleticPerformance-HealthProfessional/"],
  protein: ["DGE · Proteinzufuhr im Sport", dge + "positionen/proteinzufuhr-im-sport/"],
  carbs: ["DGE · Kohlenhydrate im Sport", dge + "kohlenhydrate-in-der-sporternaehrung/"],
  fiber: ["DGE · Fragen zu Ballaststoffen", "https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-ballaststoffen/"],
  hydration: ["DGE · Flüssigkeitsmanagement im Sport", dge + "positionen/fluessigkeitsmanagement-im-sport/"],
  activity: ["WHO · Bewegung und sedentäres Verhalten", "https://www.who.int/europe/publications/i/item/9789240014886"],
  omega: ["NIH ODS · Omega-3", "https://ods.od.nih.gov/factsheets/omega3fattyacids-consumer/"],
  d: ["NIH ODS · Vitamin D", "https://ods.od.nih.gov/factsheets/VitaminD-Consumer/"],
  magnesium: ["NIH ODS · Magnesium", "https://ods.od.nih.gov/factsheets/magnesium-HealthProfessional/"],
  zinc: ["NIH ODS · Zink", "https://ods.od.nih.gov/factsheets/Zinc-Consumer/"],
  b12: ["NIH ODS · Vitamin B12", "https://ods.od.nih.gov/factsheets/VitaminB12-Consumer/"],
  vegan: ["DGE · Position zur veganen Ernährung", "https://www.dge.de/wissenschaft/stellungnahmen-und-positionspapiere/positionen/neubewertung-der-position-zu-veganer-ernaehrung/"],
  blackseed: ["NIH/NLM · LiverTox: Schwarzkümmel", "https://www.ncbi.nlm.nih.gov/books/NBK591552/"],
  sleep: ["CDC · About Sleep", "https://www.cdc.gov/sleep/about/"],
  everyday: ["CDC · Bewegung im Alltag", "https://www.cdc.gov/physical-activity/features/getting-more-active-minutes.html"],
  activityAdults: ["CDC · Bewegung für Erwachsene", "https://www.cdc.gov/physical-activity-basics/guidelines/adults.html"],
  intensity: ["CDC · Belastung einschätzen", "https://www.cdc.gov/physical-activity-basics/measuring/index.html"],
  warmup: ["NHS · Aufwärmen", "https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/"],
  cooldown: ["NHS · Cool-down", "https://www.nhs.uk/live-well/exercise/strength-and-resistance/body-blast-cool-down/"],
  soreness: ["Newcastle Hospitals NHS · Bewegung und Muskelkater", "https://www.newcastle-hospitals.nhs.uk/services/newcastle-occupational-health-service/information-for-staff/physiotherapy/self-help-leaflets/exercise-and-your-health-a-guide-to-getting-started/"],
  recovery: ["ACSM · Erholung nach Bewegung", "https://acsm.org/recovery-active-older-adults/"],
  restIntervals: ["Studie · Satzpausen im Krafttraining", "https://pubmed.ncbi.nlm.nih.gov/27050709/"],
  balanced: ["DGE · Gut essen und trinken", "https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/"],
};
const entry = (id, category, title, words, answer, tip, keys) => ({
  id, category, title, words, answer, tip,
  sources: keys.map(key => ({ label: evidence[key][0], href: evidence[key][1] })),
});

export const healthEntries = [
  entry("creatine", "supplements", "Kreatin-Monohydrat", "creatine kreatin monohydrat kraft supplement",
    "Kreatin ist gut untersucht. Es kann bei wiederholten kurzen, intensiven Belastungen helfen, etwa bei Krafttraining oder Sprints. Für gleichmäßige Ausdauerbelastung ist ein Nutzen weniger gut belegt.",
    "Eine Zunahme auf der Waage kann auch durch zusätzlich gebundenes Wasser entstehen und ist nicht automatisch Fettzunahme.", ["performance"]),
  entry("whey", "supplements", "Whey, Isolat und Proteinpulver", "whey proteinpulver shake isoclear eiweißpulver isoprotein",
    "Whey ist Molkenprotein. Ein Shake ist eine praktische Proteinquelle, aber kein Muss, wenn deine Ernährung den Bedarf deckt.",
    "Bei Milchproteinallergie ist auch Whey-Isolat nicht geeignet. Bei Laktoseintoleranz hängt die Verträglichkeit vom Produkt ab.", ["protein", "performance"]),
  entry("amino", "supplements", "EAA und BCAA", "eaa eaas bcaa bcaas aminosäuren leucin",
    "EAA sind essenzielle Aminosäuren. BCAA sind nur drei davon. Wenn du genug hochwertiges Protein isst, nimmst du diese Aminosäuren bereits auf; für einen zusätzlichen Nutzen isolierter BCAA im Sport fehlt überzeugende Evidenz.",
    "Schau zuerst auf deine regelmäßigen Mahlzeiten statt auf einzelne Aminosäure-Produkte.", ["protein", "performance"]),
  entry("caffeine", "supplements", "Koffein und Pre-Workout", "koffein caffeine kaffee booster preworkout pre-workout",
    "Koffein kann bei bestimmten Belastungen die Leistung verbessern. Es kann aber den Schlaf verschlechtern und etwa Nervosität oder Herzklopfen begünstigen. Booster mit mehreren Inhaltsstoffen sind schwerer einzuschätzen.",
    "Berücksichtige auch Kaffee, Energy-Drinks und andere Koffeinquellen. Die Packung allein sagt nichts über deine Verträglichkeit aus.", ["performance", "sleep"]),
  entry("betaalanine", "supplements", "Beta-Alanin", "beta alanin beta-alanin betaalanin beta-alanine kribbeln",
    "Beta-Alanin wird vor allem für intensive Belastungen untersucht, die länger dauern als ein kurzer Sprint. Die Ergebnisse sind nicht für jede Sportart gleich; Hautkribbeln ist eine bekannte Nebenwirkung.",
    "Ein spürbares Kribbeln belegt noch keinen Trainingseffekt.", ["performance"]),
  entry("beet", "supplements", "Rote Bete und Nitrat", "rote bete nitrat nitrate beetroot",
    "Nitrat aus Rote-Bete-Saft kann bestimmte Ausdauerleistungen unterstützen. Der Effekt fällt je nach Belastung und Trainingsstand unterschiedlich aus.",
    "Normales Gemüse passt unabhängig davon auf den Speiseplan. Ein Konzentrat ist kein Ersatz für Training oder ausgewogene Ernährung.", ["performance"]),
  entry("iron", "supplements", "Eisen im Sport", "eisen ferritin iron eisenmangel",
    "Eisen ist wichtig für den Sauerstofftransport. Ein nachgewiesener Mangel kann die Belastbarkeit beeinträchtigen; zusätzliches Eisen verbessert die Leistung ohne Mangel nicht automatisch.",
    "Eisen nicht auf Verdacht ergänzen. Lass einen vermuteten Mangel fachlich abklären.", ["performance"]),
  entry("omega", "supplements", "Omega-3: Fischöl und Algenöl", "omega omega3 fischöl algenöl dha epa ala leinsamen",
    "Omega-3 umfasst verschiedene Fettsäuren: ALA findet sich unter anderem in Leinsamen; fetter Fisch liefert EPA und DHA. Algenöl kann je nach Produkt DHA oder auch EPA liefern.",
    "Vergleiche bei Produkten die angegebenen Mengen EPA und DHA, nicht nur die gesamte Ölmenge.", ["omega"]),
  entry("vitamind", "supplements", "Vitamin D", "vitamin d3 vitamin-d cholecalciferol",
    "Vitamin D hilft dem Körper unter anderem bei der Calciumaufnahme und trägt zur Knochengesundheit bei. Wie gut jemand versorgt ist, lässt sich nicht aus einem Chat ableiten.",
    "Sehr hohe Dosen können schaden. Bei Fragen zu einem möglichen Mangel oder zur Einnahme fachlich beraten lassen.", ["d"]),
  entry("magnesium", "supplements", "Magnesium", "magnesium magnesiummangel muskelkrämpfe krampf",
    "Magnesium ist an der Muskel- und Nervenfunktion beteiligt. Nüsse, Hülsenfrüchte und Vollkorn sind mögliche Quellen. Hohe Mengen aus Supplementen können Verdauungsbeschwerden verursachen.",
    "Ein Muskelkrampf beweist keinen Magnesiummangel. Bei wiederkehrenden Beschwerden nicht einfach die Dosis erhöhen.", ["magnesium"]),
  entry("maltodextrin", "supplements", "Maltodextrin und Sportgetränke", "maltodextrin maltodex sportgetränk gel isotonisch",
    "Maltodextrin liefert schnell verfügbare Kohlenhydrate. Das kann bei langen oder intensiven Belastungen praktisch sein, ist bei einem kurzen Alltagsworkout aber nicht automatisch nötig.",
    "Bei längeren Einheiten neue Getränke und Gels zuerst im Training ausprobieren, nicht erst am Wettkampftag.", ["carbs", "hydration"]),
  entry("zinc", "supplements", "Zink: Lebensmittel und Präparate", "zink zinc zinktabletten zinkpraeparate kupfer",
    "Zink ist ein essenzieller Mineralstoff. Fleisch, Milchprodukte, Hülsenfrüchte, Nüsse und Vollkorn können zur Versorgung beitragen. Dauerhaft zu viel Zink aus Präparaten kann die Kupferaufnahme stören.",
    "Prüfe, ob dein Multivitamin bereits Zink enthält. Bei Fragen zu Mangel oder Wechselwirkungen hilft eine qualifizierte Beratung.", ["zinc"]),
  entry("b12", "supplements", "Vitamin B12 bei veganer Ernährung", "b12 vitaminb12 cobalamin kobalamin vegan pflanzlich angereichert",
    "Vitamin B12 ist unter anderem für Blutbildung und Nerven wichtig. Pflanzliche Lebensmittel enthalten es normalerweise nur, wenn es zugesetzt wurde. Die DGE empfiehlt gesunden Erwachsenen bei veganer Ernährung, Vitamin B12 zuverlässig über ein Präparat zu ergänzen.",
    "Verlass dich bei pflanzlichen Produkten nicht auf Vermutungen: Schau auf die Kennzeichnung. Individuelle Fragen zur Versorgung gehören in eine qualifizierte Beratung.", ["b12", "vegan"]),
  entry("blackseed", "supplements", "Schwarzkümmelöl (Nigella sativa)", "schwarzkuemmel schwarzkummel schwarzkummeloel schwarzkuemmeloel nigella sativa black seed blackseed",
    "Schwarzkümmelsamen werden als Gewürz verwendet. Das Öl wird auch als Nahrungsergänzung angeboten. Die bisherigen Untersuchungen liefern keinen überzeugenden Nachweis für einen allgemeinen gesundheitlichen Nutzen.",
    "Gewürz und konzentriertes Produkt sind nicht dasselbe. Verwende das Öl nicht als Ersatz für medizinische Behandlung.", ["blackseed"]),
  entry("protein", "nutrition", "Protein aus Mahlzeiten", "protein eiweiß eiweiss muskelaufbau hülsenfrüchte tofu skyr quark",
    "Protein unterstützt Muskelaufbau und Regeneration. Eine abwechslungsreiche Ernährung kann die Zufuhr abdecken; Hülsenfrüchte, Tofu, Milchprodukte, Eier, Fisch und Fleisch sind mögliche Quellen.",
    "Praktischer Einstieg: Baue über den Tag mehrere proteinhaltige Mahlzeiten ein, statt alles mit einem späten Shake ausgleichen zu wollen.", ["protein"]),
  entry("carbs", "nutrition", "Kohlenhydrate rund ums Training", "kohlenhydrate carbs hafer reis nudeln glykogen vor nach workout",
    "Kohlenhydrate liefern Energie, besonders bei höherer Intensität. Wie viel und wann sinnvoll ist, hängt von Länge, Intensität und Abstand zur nächsten Einheit ab.",
    "Wenn vor dem Training wenig Zeit bleibt, sind verträgliche, vertraute Lebensmittel oft sinnvoller als eine große Mahlzeit.", ["carbs"]),
  entry("fiber", "nutrition", "Ballaststoffe und Vollkorn", "ballaststoffe fiber vollkorn gemüse verdauung hafer hülsenfrüchte",
    "Vollkorn, Hülsenfrüchte, Gemüse, Obst und Nüsse liefern Ballaststoffe. Diese sind ein wichtiger Teil einer ausgewogenen Ernährung.",
    "Wer bisher wenig davon isst, kann den Anteil schrittweise erhöhen und ausreichend trinken.", ["fiber"]),
  entry("hydration", "nutrition", "Trinken und Elektrolyte", "wasser trinken flüssigkeit elektrolyte natrium schweiß schwitzen",
    "Flüssigkeitsbedarf im Sport hängt von Belastungsdauer, Hitze und persönlichem Schweißverlust ab. Bei längeren, schweißtreibenden Einheiten kann Natrium zusätzlich zum Wasser eine Rolle spielen.",
    "Trinke bei langen Belastungen nicht zwanghaft möglichst viel Wasser: Auch übermäßiges Trinken kann schaden.", ["hydration"]),
  entry("strength", "fitness", "Krafttraining anfangen", "krafttraining muskelaufbau anfänger einsteiger gym kraft hanteln",
    "Für gesunde Erwachsene empfiehlt die WHO neben Ausdaueraktivität auch muskelkräftigende Bewegung an mindestens zwei Tagen pro Woche. Ein Einstieg darf deutlich kleiner sein als das langfristige Ziel.",
    "Starte mit Übungen, die du kontrolliert ausführen kannst, und steigere die Belastung schrittweise.", ["activity"]),
  entry("cardio", "fitness", "Ausdauer langsam aufbauen", "cardio ausdauer joggen laufen radfahren kondition bewegung",
    "Zügiges Gehen, Radfahren oder andere moderate Bewegung können zur empfohlenen wöchentlichen Ausdaueraktivität beitragen. Bewegung muss nicht in langen Blöcken stattfinden, um zu zählen.",
    "Wähle für den Einstieg eine Aktivität, die in deinen Alltag passt und die du regelmäßig wiederholen kannst.", ["activity"]),
  entry("sleep", "fitness", "Schlaf und Regeneration", "schlaf schlafen müdigkeit regeneration recovery erholung",
    "Die meisten Erwachsenen brauchen mindestens sieben Stunden Schlaf; der Bedarf hängt unter anderem vom Alter ab. Auch Regelmäßigkeit und Schlafqualität zählen.",
    "Eine möglichst regelmäßige Aufstehzeit und weniger Koffein am späten Tag sind einfache erste Schritte.", ["sleep"]),
  entry("vitamins", "supplements", "Vitamine und Mineralstoffe im Training", "vitamin vitamine magnesium zink mineralstoffe multivitamin",
    "Nahrungsergänzung ersetzt keine ausgewogene Ernährung. Mehr Vitamine oder Mineralstoffe bedeuten nicht automatisch mehr Trainingsleistung; je nach Stoff und Menge kann zu viel schaden.",
    "Prüfe bei mehreren Produkten, ob dieselben Stoffe mehrfach enthalten sind. Bei Medikamenten oder vermutetem Mangel fachlich nachfragen.", ["performance"]),
  entry("soreness", "fitness", "Muskelkater nach dem Training", "muskelkater doms ungewohnt wund steif",
    "Nach einer ungewohnten Belastung können Muskeln erst später empfindlich oder steif werden. Muskelkater ist kein Qualitätsmerkmal für ein Workout und muss nicht absichtlich provoziert werden.",
    "Steigere neue Belastungen schrittweise. Plötzlich auftretende, starke oder anhaltende Beschwerden sind kein Anlass, einfach weiterzutrainieren.", ["soreness"]),
  entry("restdays", "fitness", "Ruhetag und aktive Erholung", "ruhetage restday restdays trainingspause regenerieren trainingsfrei erholung pausen",
    "Nach anstrengenden Einheiten kann eine Pause von strukturiertem Training sinnvoll sein. Lockeres Gehen ist eine Option, wenn es sich gut anfühlt. Vollständige Ruhe ist genauso erlaubt.",
    "Plane zwischen fordernden Einheiten bewusst Zeit zur Erholung ein, statt verpasste Einheiten nachzuholen.", ["recovery"]),
  entry("frequency", "fitness", "Trainingshäufigkeit beim Krafttraining", "oft haufig trainingshaufigkeit trainingstage zweimal zwei woche wochentlich regelmassig trainieren",
    "Als allgemeine Orientierung empfehlen Bewegungsleitlinien für Erwachsene muskelkräftigende Aktivitäten für die großen Muskelgruppen an mindestens zwei Tagen pro Woche. Ein Einstieg darf kleiner sein.",
    "Setze zwei gut machbare Termine statt eines Plans, den du nur für kurze Zeit durchhältst.", ["activityAdults"]),
  entry("warmup", "fitness", "Aufwärmen vor dem Workout", "aufwarmen aufwarmung aufwarmprogramm warmup warm up vorbereiten warmmachen",
    "Ein Aufwärmen beginnt ruhig und bereitet dich schrittweise auf die geplante Bewegung vor. Welche Bewegungen passen, hängt vom Workout ab.",
    "Fang beispielsweise mit lockerem Gehen oder Marschieren an, bevor du zu anstrengenderen Bewegungen übergehst.", ["warmup"]),
  entry("cooldown", "fitness", "Cool-down nach dem Workout", "cooldown cool down auslaufen abwarmen beruhigen runterkommen nachbereitung",
    "Beim Cool-down lässt du eine anstrengende Einheit allmählich ausklingen. Du kannst das Tempo schrittweise senken und danach, wenn es angenehm ist, sanfte Bewegungen ergänzen.",
    "Lauf zum Beispiel ein Stück locker aus und gehe anschließend, statt beim letzten Intervall auf vollem Tempo zu bleiben.", ["cooldown", "soreness"]),
  entry("everyday", "fitness", "Alltagsbewegung und Sitzpausen", "schritte alltag alltagsbewegung sitzpausen gehen bewegungspause buro treppe sitzen spazieren spaziergang",
    "Bewegung muss kein klassisches Workout sein. Kurze Wege zu Fuß und Bewegungspausen können helfen, weniger lange am Stück zu sitzen. Gehen zählt auch in kurzen Abschnitten.",
    "Verknüpfe Bewegung mit etwas, das du ohnehin machst: eine kurze Runde nach dem Mittagessen oder die Treppe, wenn es für dich passt.", ["everyday", "activityAdults"]),
  entry("cardio-intensity", "fitness", "Cardio-Intensität: der Sprechtest", "sprechtest talktest intensitat moderat anstrengend tempo belastung herzfrequenz",
    "Als grobe Orientierung für moderate Ausdauerbelastung gilt: Sprechen geht noch, Singen meist nicht. Bei intensiver Belastung sind oft nur wenige Wörter am Stück möglich.",
    "Passe das Tempo an dein aktuelles Gefühl und die Bedingungen an. Dieselbe Strecke kann sich an verschiedenen Tagen unterschiedlich anstrengend anfühlen.", ["intensity"]),
  entry("balanced", "nutrition", "Ausgewogen essen im Alltag", "ausgewogen ausgewogene vollwertig vollwertige ernahrungsalltag tellermodell mahlzeiten alltag",
    "Die DGE setzt auf Vielfalt: Gemüse, Obst, Vollkorn, Hülsenfrüchte, Nüsse und pflanzliche Öle können die Basis bilden. Wasser ist das bevorzugte Getränk. Es geht um das Gesamtbild, nicht um eine perfekte Einzelmahlzeit.",
    "Beispiel für einen einfachen Teller: Linsen, buntes Gemüse und Vollkornreis, dazu Wasser.", ["balanced"]),
  entry("sleep-routine", "fitness", "Schlafroutine und Abendgewohnheiten", "schlafhygiene schlafroutine bildschirm handy abendroutine schlafenszeit aufstehzeit smartphone",
    "Ähnliche Zeiten zum Aufstehen und Schlafengehen helfen, einen Rhythmus beizubehalten. Weniger Bildschirmzeit kurz vor dem Schlafengehen und weniger spätes Koffein sind einfache Ansätze.",
    "Wähle für eine Woche eine machbare Veränderung, etwa das Handy vor dem Schlafen wegzulegen.", ["sleep"]),
  entry("breaks", "fitness", "Satzpausen beim Krafttraining", "satzpause satzpausen satz satze satzen pausieren zwischen pause krafttraining",
    "Satzpausen helfen, den nächsten Satz kontrolliert zu beginnen. Wie lang sie sinnvoll sind, hängt unter anderem von Anstrengung und Ziel ab. Bei fordernden Sätzen kann mehr Pause nötig sein.",
    "Gib dir genug Zeit, um wieder ruhig zu atmen und die nächste Wiederholung sauber vorzubereiten. Die Uhr ist nur eine Orientierung.", ["restIntervals"]),
];

export const healthCategories = Object.freeze({ all: "Alle", supplements: "Supplements", nutrition: "Ernährung", fitness: "Training & Erholung" });
const normalize = value => String(value).toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/\p{M}/gu, "");
const wordsOf = value => normalize(value).match(/[a-z0-9]+/g) || [];
const needsCare = /\b(brustschmerz(?:en)?|brustdruck|atemnot|luftnot|keine luft|druck (?:auf der|in der) brust|ohnmacht|bewusstlos|notfall|uberdosis|herzrasen|(?:knie|rucken|schulter|muskel)?schmerz(?:en)?|verletzung|diagnose|medikament(?:e|en)?|wechselwirkung(?:en)?|schwanger(?:schaft)?|stillzeit|essstorung|magersucht)\b/;
const urgent = /\b(brustschmerz(?:en)?|brustdruck|atemnot|luftnot|keine luft|druck (?:auf der|in der) brust|ohnmacht|bewusstlos|notfall|uberdosis)\b/;
const stop = new Set("was wie ist sind hilft wann brauche kann soll muss ich du mir mein meine mich ein eine und oder gegen fur beim nach habe gute mehr mit ohne dem vor beim lohnt viel welche beim beste bringt sport training supplement essen gesundheit nehmen machen uber".split(" "));

export function findHealthEntries(text, category = "all") {
  const tokens = [...new Set(wordsOf(text).filter(word => word.length >= 3 && !stop.has(word)))];
  const entries = healthEntries.filter(item => category === "all" || item.category === category);
  if (!String(text).trim()) return entries;
  if (!tokens.length) return [];
  return entries.map(item => {
    const title = wordsOf(item.title), aliases = wordsOf(item.words);
    const score = tokens.reduce((sum, token) => sum + (title.includes(token) ? 4 : aliases.includes(token) ? 2 : 0), 0);
    return { item, score };
  }).filter(result => result.score > 0).sort((a,b) => b.score - a.score).map(result => result.item);
}

const coachIntents = [
  [/\b(muskelkater|doms)\b/, "soreness"],
  [/\b(satzpausen?|zwischen (?:den |zwei )?satzen)\b/, "breaks"],
  [/\b(aufwarmen|aufwarmung|warm\s*up)\b/, "warmup"],
  [/\b(cool\s*down|auslaufen)\b/, "cooldown"],
  [/\b(rest\s*days?|ruhetage?|aktive erholung)\b/, "restdays"],
  [/\b(schlafroutine|schlafhygiene|handy (?:vor dem|vorm) schlaf)\b/, "sleep-routine"],
  [/\b(ausgewogen(?:e|er)?|tellermodell)\b/, "balanced"],
  [/\b(alltagsbewegung|sitzpausen?|schritte (?:am tag|im alltag))\b/, "everyday"],
  [/\b(sprechtest|talk\s*test|cardio intensitat)\b/, "cardio-intensity"],
  [/\b(trainingshaufigkeit|wie oft .{0,35}(?:krafttraining|trainieren)|krafttraining .{0,25}pro woche)\b/, "frequency"],
];

export function consultHealthLexicon(question) {
  const text = normalize(question).replace(/[^a-z0-9 ]/g, " ");
  if (urgent.test(text)) return { mode: "urgent", entries: [] };
  if (needsCare.test(text)) return { mode: "care", entries: [] };
  const intent = coachIntents.find(([pattern]) => pattern.test(text))?.[1];
  const matches = String(question).trim() ? findHealthEntries(question) : [];
  const preferred = intent ? healthEntries.find(item => item.id === intent) : undefined;
  const entries = preferred ? [preferred, ...matches.filter(item => item.id !== intent)].slice(0, 3) : matches.slice(0, 3);
  return { mode: entries.length ? "match" : "unknown", entries };
}
