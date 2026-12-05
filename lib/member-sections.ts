import { Dumbbell, HeartPulse, Home, Swords, User } from "lucide-react";
import { ACCOUNT_COPY } from "./account-copy";
import type { HomeLanguage } from "./home-locale";

export const memberSections = [
  { href: "/dashboard", key: "home", icon: Home, pages: ["/dashboard", "/mitteilungen", "/fortschritt"], items: [
    ["overview", "/dashboard"], ["inbox", "/mitteilungen"], ["progress", "/fortschritt"],
  ] },
  { href: "/quests", key: "quests", icon: Swords, pages: ["/quests", "/challenges", "/leaderboard"], items: [
    ["daily", "/quests"], ["week", "/quests#quest-week"], ["history", "/quests#quest-history"],
    ["challenges", "/challenges"], ["ranking", "/leaderboard"],
  ] },
  { href: "/arena", key: "training", icon: Dumbbell, pages: ["/arena"], items: [
    ["overview", "/arena"], ["workouts", "/arena#arena-workout-templates"], ["exercises", "/arena#arena-exercise-guide"],
    ["history", "/arena#arena-workout-history"],
  ] },
  { href: "/health", key: "health", icon: HeartPulse, pages: ["/health"], items: [
    ["overview", "/health"], ["food", "/health#health-food"], ["steps", "/health#health-steps"], ["water", "/health#health-water"],
    ["sleep", "/health#health-sleep"], ["knowledge", "/health#health-lexicon"],
  ] },
  { href: "/profil", key: "profile", icon: User, pages: ["/profil"], items: [
    ["about", "/profil#profile-preferences"], ["social", "/profil#profile-social"],
    ["privacy", "/profil#profile-privacy"], ["goal", "/profil#profile-goal"], ["premium", "/premium"],
  ] },
] as const;

export function memberSection(pathname: string) {
  return memberSections.find(section => section.pages.some(path => pathname === path || pathname.startsWith(path + "/")));
}

const wording = {
  de: ["Training", "Bereiche", "Übersicht", "Mitteilungen", "Fortschritt", "Tagesquests", "Quest-Woche", "Verlauf", "Workout-Vorlagen", "Übungsbibliothek", "Ernährung", "Schritte", "Trinken", "Schlaf", "Lexikon", "Über mich", "Privatsphäre", "Trainingsziel"],
  en: ["Training", "Sections", "Overview", "Notifications", "Progress", "Daily quests", "Quest week", "History", "Workout templates", "Exercise library", "Nutrition", "Steps", "Water", "Sleep", "Knowledge", "About me", "Privacy", "Training goal"],
  tr: ["Antrenman", "Bölümler", "Genel bakış", "Bildirimler", "İlerleme", "Günlük görevler", "Görev haftası", "Geçmiş", "Antrenman şablonları", "Egzersiz kitaplığı", "Beslenme", "Adımlar", "Su", "Uyku", "Bilgi", "Hakkımda", "Gizlilik", "Antrenman hedefi"],
  ar: ["التدريب", "الأقسام", "نظرة عامة", "الإشعارات", "التقدم", "المهام اليومية", "أسبوع المهام", "السجل", "قوالب التمارين", "مكتبة التمارين", "التغذية", "الخطوات", "الماء", "النوم", "المعرفة", "عني", "الخصوصية", "هدف التدريب"],
  fr: ["Training", "Rubriques", "Vue d’ensemble", "Notifications", "Progrès", "Quêtes du jour", "Semaine de quêtes", "Historique", "Modèles de séances", "Bibliothèque d’exercices", "Nutrition", "Pas", "Hydratation", "Sommeil", "Lexique", "À propos de moi", "Confidentialité", "Objectif d’entraînement"],
  es: ["Entrenar", "Apartados", "Resumen", "Notificaciones", "Progreso", "Misiones diarias", "Semana de misiones", "Historial", "Rutinas", "Biblioteca de ejercicios", "Nutrición", "Pasos", "Agua", "Sueño", "Guía", "Sobre mí", "Privacidad", "Objetivo de entrenamiento"],
  it: ["Allenati", "Sezioni", "Panoramica", "Notifiche", "Progressi", "Missioni del giorno", "Settimana di missioni", "Cronologia", "Schede allenamento", "Libreria esercizi", "Nutrizione", "Passi", "Acqua", "Sonno", "Guida", "Su di me", "Privacy", "Obiettivo di allenamento"],
  pl: ["Trening", "Sekcje", "Przegląd", "Powiadomienia", "Postępy", "Misje dzienne", "Tydzień misji", "Historia", "Plany treningowe", "Biblioteka ćwiczeń", "Żywienie", "Kroki", "Nawodnienie", "Sen", "Wiedza", "O mnie", "Prywatność", "Cel treningowy"],
  uk: ["Тренування", "Розділи", "Огляд", "Сповіщення", "Прогрес", "Щоденні завдання", "Тиждень завдань", "Історія", "Шаблони тренувань", "Бібліотека вправ", "Харчування", "Кроки", "Вода", "Сон", "Довідник", "Про мене", "Конфіденційність", "Мета тренувань"],
  ru: ["Тренировки", "Разделы", "Обзор", "Уведомления", "Прогресс", "Дневные задания", "Неделя заданий", "История", "Шаблоны тренировок", "Библиотека упражнений", "Питание", "Шаги", "Вода", "Сон", "Справочник", "Обо мне", "Конфиденциальность", "Цель тренировок"],
} as const satisfies Record<HomeLanguage, readonly [string,string,string,string,string,string,string,string,string,string,string,string,string,string,string,string,string,string]>;

export function memberSectionCopy(language: HomeLanguage) {
  const [training, sections, overview, inbox, progress, daily, week, history, workouts, exercises,
    food, steps, water, sleep, knowledge, about, privacy, goal] = wording[language];
  const { home, quests, health, profile, challenges, ranking, navigation } = ACCOUNT_COPY[language];
  return { training, sections, overview, inbox, progress, daily, week, history, workouts, exercises, food, steps, water,
    sleep, knowledge, about, privacy, goal, home, quests, health, profile, challenges, ranking, navigation,
    social: "Social Media", premium: "BodyQuest Premium" };
}
