// Static interface copy only. Exercise descriptions and member-entered data keep their source language.
const copy = {
  "de": {
    "title": "Trainings-Arena",
    "intro": "Zusätzlich trainieren – ohne Druck, in deinem Tempo.",
    "loading": "Arena wird geladen…",
    "suspense": "Lade Arena…",
    "search": "Übungen suchen",
    "placeholder": "Übung, Muskel oder Gerät",
    "start": "Workout starten",
    "active": "Aktives Workout",
    "finish": "Workout abschließen",
    "saving": "Workout wird gespeichert …",
    "back": "Zur Übungsauswahl",
    "section": "Workout-Übungen",
    "getStarted": "Wähle unten mindestens eine Übung mit „+ Zum Workout“. Im Cardio-Tab kannst du den Timer ohne Übung starten.",
    "planPrompt": "Starte und beende jeden Satz selbst. Beim Beenden startet die eingestellte Pause.",
    "needSet": "Erfasse mindestens einen abgeschlossenen Satz.",
    "running": "Beende oder brich zuerst den laufenden Satz ab.",
    "details": "Technik, Sicherheit & Muskeln",
    "add": "+ Zum Workout",
    "remove": "Entfernen",
    "more": "Weitere Workout-Übungen anzeigen",
    "none": "Keine Übung gefunden. Versuch einen anderen Suchbegriff oder Filter.",
    "reset": "Suche und Filter zurücksetzen"
  },
  "ru": {
    "title": "Тренировочная арена",
    "intro": "Тренируйся в своём темпе, без давления.",
    "loading": "Загрузка тренировочной арены…",
    "suspense": "Загрузка арены…",
    "search": "Поиск упражнений",
    "placeholder": "Упражнение, мышца или оборудование",
    "start": "Начать тренировку",
    "active": "Текущая тренировка",
    "finish": "Завершить тренировку",
    "saving": "Сохранение тренировки…",
    "back": "К выбору упражнений",
    "section": "Упражнения тренировки",
    "getStarted": "Добавь хотя бы одно упражнение кнопкой «+ В тренировку». Во вкладке кардио таймер можно запустить без упражнения.",
    "planPrompt": "Запускай и завершай каждый подход вручную. После завершения начнётся заданная пауза.",
    "needSet": "Запиши хотя бы один завершённый подход.",
    "running": "Сначала заверши или отмени текущий подход.",
    "details": "Техника, безопасность и мышцы",
    "add": "+ В тренировку",
    "remove": "Удалить",
    "more": "Показать ещё упражнения",
    "none": "Упражнения не найдены. Попробуй изменить запрос или фильтр.",
    "reset": "Сбросить поиск и фильтры"
  },
  "en": {
    "title": "Training arena",
    "intro": "Train at your own pace, without pressure.",
    "loading": "Loading the training arena…",
    "suspense": "Loading the arena…",
    "search": "Search exercises",
    "placeholder": "Exercise, muscle or equipment",
    "start": "Start workout",
    "active": "Active workout",
    "finish": "Finish workout",
    "saving": "Saving workout…",
    "back": "Back to exercise selection",
    "section": "Workout exercises",
    "getStarted": "Add at least one exercise with “+ Add to workout”. In the Cardio tab, you can start the timer without choosing an exercise.",
    "planPrompt": "Start and finish each set yourself. The selected rest timer starts when you finish the set.",
    "needSet": "Log at least one completed set.",
    "running": "Finish or cancel the current set first.",
    "details": "Technique, safety & muscles",
    "add": "+ Add to workout",
    "remove": "Remove",
    "more": "Show more workout exercises",
    "none": "No exercises found. Try a different search or filter.",
    "reset": "Reset search and filters"
  }
} as const;

export function arenaInterfaceCopy(language: string) {
  return language === "ru" ? copy.ru : language === "en" ? copy.en : copy.de;
}

export function arenaBuilderHeading(language: string, count: number) {
  if (language === "ru") return `Моя тренировка (упражнений: ${count})`;
  if (language === "en") return `My workout (${count} ${count === 1 ? "exercise" : "exercises"})`;
  return `Mein Workout (${count} Übungen)`;
}
