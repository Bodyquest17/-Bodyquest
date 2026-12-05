import type { HomeLanguage } from "./home-locale";

type WorkoutStepsCopy = readonly [
  view: string, overview: string, guided: string, stage: string, progress: string,
  navigation: string, previous: string, next: string, last: string,
];

export const workoutStepsCopy = {
  de: ["Workout-Ansicht", "Übersicht", "Schritt für Schritt", "Übung {current} von {total}", "Position im Workout", "Übung wechseln", "Vorherige Übung", "Nächste Übung", "Letzte Übung. Du kannst dein Workout unten speichern, sobald du fertig bist."],
  en: ["Workout view", "Overview", "Step by step", "Exercise {current} of {total}", "Workout progress", "Change exercise", "Previous exercise", "Next exercise", "Last exercise. Save your workout below when you’re done."],
  tr: ["Antrenman görünümü", "Genel bakış", "Adım adım", "{total} egzersizden {current}. egzersiz", "Antrenman ilerlemesi", "Egzersizi değiştir", "Önceki egzersiz", "Sonraki egzersiz", "Son egzersiz. Bitirdiğinde antrenmanını aşağıdan kaydedebilirsin."],
  ar: ["عرض التمرين", "نظرة عامة", "خطوة بخطوة", "التمرين {current} من {total}", "التقدم في التمرين", "تغيير التمرين", "التمرين السابق", "التمرين التالي", "هذا هو التمرين الأخير. يمكنك حفظ حصتك التدريبية أدناه عند الانتهاء."],
  fr: ["Affichage de la séance", "Vue d’ensemble", "Pas à pas", "Exercice {current} sur {total}", "Progression de la séance", "Changer d’exercice", "Exercice précédent", "Exercice suivant", "Dernier exercice. Enregistre ta séance ci-dessous une fois terminée."],
  es: ["Vista del entrenamiento", "Resumen", "Paso a paso", "Ejercicio {current} de {total}", "Progreso del entrenamiento", "Cambiar de ejercicio", "Ejercicio anterior", "Siguiente ejercicio", "Último ejercicio. Guarda tu entrenamiento abajo cuando termines."],
  it: ["Vista dell’allenamento", "Panoramica", "Passo dopo passo", "Esercizio {current} di {total}", "Avanzamento dell’allenamento", "Cambia esercizio", "Esercizio precedente", "Esercizio successivo", "Ultimo esercizio. Al termine puoi salvare l’allenamento qui sotto."],
  pl: ["Widok treningu", "Przegląd", "Krok po kroku", "Ćwiczenie {current} z {total}", "Postęp treningu", "Zmień ćwiczenie", "Poprzednie ćwiczenie", "Następne ćwiczenie", "Ostatnie ćwiczenie. Po zakończeniu możesz zapisać trening poniżej."],
  uk: ["Вигляд тренування", "Огляд", "Крок за кроком", "Вправа {current} з {total}", "Прогрес тренування", "Змінити вправу", "Попередня вправа", "Наступна вправа", "Остання вправа. Коли завершиш, можеш зберегти тренування нижче."],
  ru: ["Вид тренировки", "Обзор", "Шаг за шагом", "Упражнение {current} из {total}", "Ход тренировки", "Сменить упражнение", "Предыдущее упражнение", "Следующее упражнение", "Последнее упражнение. Когда закончишь, можешь сохранить тренировку ниже."],
} as const satisfies Record<HomeLanguage, WorkoutStepsCopy>;
