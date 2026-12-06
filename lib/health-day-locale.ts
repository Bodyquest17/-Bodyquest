import type { HomeLanguage } from "./home-locale";

type DayCopy = readonly [
  diary: string, today: string, chooseDate: string, goToToday: string,
  previousDay: string, diaryDate: string, nextDay: string, overview: string,
];

export const HEALTH_DAY_COPY: Record<HomeLanguage, DayCopy> = {
  de: ["Tagebuch","Heute","Tagebuchdatum wählen","Zu heute","Vorheriger Tag","Tagebuchdatum","Nächster Tag","Dein Tag im Überblick"],
  en: ["Diary","Today","Choose a diary date","Go to today","Previous day","Diary date","Next day","Your day at a glance"],
  tr: ["Günlük","Bugün","Günlük tarihi seç","Bugüne dön","Önceki gün","Günlük tarihi","Sonraki gün","Gününe kısa bakış"],
  ar: ["اليوميات","اليوم","اختر تاريخ اليوميات","العودة إلى اليوم","اليوم السابق","تاريخ اليوميات","اليوم التالي","ملخّص يومك"],
  fr: ["Journal","Aujourd’hui","Choisir une date du journal","Revenir à aujourd’hui","Jour précédent","Date du journal","Jour suivant","Ta journée en bref"],
  es: ["Diario","Hoy","Elegir una fecha del diario","Volver a hoy","Día anterior","Fecha del diario","Día siguiente","Tu día de un vistazo"],
  it: ["Diario","Oggi","Scegli una data del diario","Torna a oggi","Giorno precedente","Data del diario","Giorno successivo","La tua giornata in breve"],
  pl: ["Dziennik","Dziś","Wybierz datę w dzienniku","Wróć do dzisiaj","Poprzedni dzień","Data w dzienniku","Następny dzień","Twój dzień w skrócie"],
  uk: ["Щоденник","Сьогодні","Вибрати дату щоденника","До сьогодні","Попередній день","Дата щоденника","Наступний день","Твій день коротко"],
  ru: ["Дневник","Сегодня","Выбрать дату дневника","К сегодняшнему дню","Предыдущий день","Дата дневника","Следующий день","Твой день вкратце"],
};
