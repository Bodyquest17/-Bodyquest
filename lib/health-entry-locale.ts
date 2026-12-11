const de = {
  steps:"Schritte", stepsTarget:"Schrittziel", stepsInfo:"Trage den Tageswert ein, zum Beispiel aus Apple Health. Der neue Wert ersetzt den alten; er wird nicht addiert.",
  dailySteps:"Schrittzahl des Tages", stepsPlaceholder:"z. B. 8.452", editStepTarget:"Schrittziel ändern", dailyStepTarget:"Mein Schrittziel pro Tag",
  saveStepTarget:"Schrittziel speichern", stepTargetInfo:"Nur für die Anzeige auf diesem Gerät. Dein Kalorienziel bleibt unverändert.",
  sleep:"Schlaf", sleepTarget:"Schlafziel", sleepHours:"Stunden Schlaf", sleepMinutes:"Minuten Schlaf", hours:"Stunden", minutes:"Minuten", h:"h", min:"min",
  notes:"Meine Notizen", dailyNote:"Tagesnotiz", notePlaceholder:"Wie lief dein Tag? Training, Ernährung, Motivation ...", saveNote:"Notiz speichern",
  food:"Ernährung", calories:"Kaloriencoach", drinks:"Getränke", supplements:"Supplements", save:"Speichern",
  invalidGoal:"Gib ein Schrittziel von 1 bis 200.000 ein.", goalSaved:"Schrittziel auf diesem Gerät gespeichert.", goalFailed:"Das Schrittziel konnte auf diesem Gerät nicht gespeichert werden.",
  unreadable:"Gespeicherte Daten konnten nicht geladen werden.", stored:"Auf diesem Gerät gespeichert.",
  failed:"Speichern fehlgeschlagen. Bitte Browser-Speicher prüfen.",
  invalidSteps:"Bitte eine gültige Schrittzahl von 0 bis 200.000 eingeben.", invalidSleep:"Bitte eine gültige Schlafdauer eingeben.",
} as const;

const ru = {
  steps:"Шаги", stepsTarget:"Цель по шагам", stepsInfo:"Введи число шагов за день, например из Apple Health. Новое значение заменяет прежнее, а не прибавляется к нему.",
  dailySteps:"Количество шагов за день", stepsPlaceholder:"Например, 8 452", editStepTarget:"Изменить цель по шагам", dailyStepTarget:"Моя цель по шагам на день",
  saveStepTarget:"Сохранить цель по шагам", stepTargetInfo:"Цель отображается только на этом устройстве. Цель по калориям не меняется.",
  sleep:"Сон", sleepTarget:"Цель по сну", sleepHours:"Часы сна", sleepMinutes:"Минуты сна", hours:"Часы", minutes:"Минуты", h:"ч", min:"мин",
  notes:"Мои заметки", dailyNote:"Заметка о дне", notePlaceholder:"Как прошёл день? Тренировка, питание, мотивация…", saveNote:"Сохранить заметку",
  food:"Питание", calories:"Цель по калориям", drinks:"Напитки", supplements:"Добавки", save:"Сохранить",
  invalidGoal:"Укажи цель от 1 до 200 000 шагов.", goalSaved:"Цель по шагам сохранена на этом устройстве.",
  goalFailed:"Не удалось сохранить цель по шагам на этом устройстве.", unreadable:"Не удалось загрузить сохранённые данные.",
  stored:"Сохранено на этом устройстве.", failed:"Не удалось сохранить данные. Проверь настройки хранилища браузера.",
  invalidSteps:"Укажи число шагов от 0 до 200 000.", invalidSleep:"Укажи допустимую продолжительность сна.",
} satisfies Record<keyof typeof de,string>;

export function healthEntryCopy(language:string){
  return language==="ru"?{...ru,lang:"ru" as const}:{...de,lang:"de" as const};
}
export type HealthEntryMessage="unreadable"|"stored"|"failed"|"invalidSteps"|"invalidSleep";
export type HealthStepGoalMessage="invalidGoal"|"goalSaved"|"goalFailed";
