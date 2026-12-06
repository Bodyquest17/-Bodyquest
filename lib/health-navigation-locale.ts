import type { HealthView } from "./healthSections.mjs";
import type { HomeLanguage } from "./home-locale";

type Group = "overview" | "nutrition" | "daily" | "knowledge";
type Pair = readonly [label: string, hint: string];
type Copy = {
  title: string;
  subtitle: string;
  topics: string;
  sections: string;
  groups: Record<Group, Pair>;
  views: Record<HealthView, string>;
};

export const HEALTH_NAVIGATION_COPY: Record<HomeLanguage, Copy> = {
  de: {
    title: "Gesundheit", subtitle: "Tagebuch, Ernährung und dein Health-Coach.",
    topics: "Gesundheitsthemen", sections: "Unterbereiche",
    groups: {overview:["Übersicht","Dein Tag"],nutrition:["Ernährung","Essen, Rezepte & mehr"],daily:["Alltag","Wasser, Schritte, Schlaf"],knowledge:["Coach & Wissen","Fragen und Lexikon"]},
    views: {"health-overview":"Übersicht","health-food":"Essen","health-meals":"Rezepte","health-calories":"Kalorien","health-supplements":"Supplements","health-water":"Wasser","health-steps":"Schritte","health-sleep":"Schlaf","health-notes":"Notizen","health-coach":"Coach","health-lexicon":"Lexikon"},
  },
  en: {
    title: "Health", subtitle: "Your diary, nutrition and health coach.",
    topics: "Health topics", sections: "Health sections",
    groups: {overview:["Overview","Your day"],nutrition:["Nutrition","Food, recipes and more"],daily:["Daily habits","Water, steps, sleep"],knowledge:["Coach & knowledge","Questions and glossary"]},
    views: {"health-overview":"Overview","health-food":"Food","health-meals":"Recipes","health-calories":"Calories","health-supplements":"Supplements","health-water":"Water","health-steps":"Steps","health-sleep":"Sleep","health-notes":"Notes","health-coach":"Coach","health-lexicon":"Glossary"},
  },
  tr: {
    title: "Sağlık", subtitle: "Günlüğün, beslenme ve sağlık koçun.",
    topics: "Sağlık konuları", sections: "Alt bölümler",
    groups: {overview:["Genel bakış","Günün"],nutrition:["Beslenme","Yemek, tarifler ve daha fazlası"],daily:["Günlük alışkanlıklar","Su, adımlar, uyku"],knowledge:["Koç ve bilgi","Sorular ve sözlük"]},
    views: {"health-overview":"Genel bakış","health-food":"Yemek","health-meals":"Tarifler","health-calories":"Kalori","health-supplements":"Takviyeler","health-water":"Su","health-steps":"Adımlar","health-sleep":"Uyku","health-notes":"Notlar","health-coach":"Koç","health-lexicon":"Sözlük"},
  },
  ar: {
    title: "الصحة", subtitle: "يومياتك وتغذيتك ومدرّب صحتك.",
    topics: "موضوعات الصحة", sections: "الأقسام الفرعية",
    groups: {overview:["نظرة عامة","يومك"],nutrition:["التغذية","الطعام والوصفات والمزيد"],daily:["العادات اليومية","الماء والخطوات والنوم"],knowledge:["المدرّب والمعرفة","الأسئلة والمعجم"]},
    views: {"health-overview":"نظرة عامة","health-food":"الطعام","health-meals":"الوصفات","health-calories":"السعرات الحرارية","health-supplements":"المكمّلات","health-water":"الماء","health-steps":"الخطوات","health-sleep":"النوم","health-notes":"الملاحظات","health-coach":"المدرّب","health-lexicon":"المعجم"},
  },
  fr: {
    title: "Santé", subtitle: "Ton journal, ton alimentation et ton coach santé.",
    topics: "Thèmes de santé", sections: "Rubriques de santé",
    groups: {overview:["Vue d’ensemble","Ta journée"],nutrition:["Alimentation","Repas, recettes et plus"],daily:["Habitudes quotidiennes","Eau, pas, sommeil"],knowledge:["Coach et savoir","Questions et lexique"]},
    views: {"health-overview":"Vue d’ensemble","health-food":"Repas","health-meals":"Recettes","health-calories":"Calories","health-supplements":"Compléments","health-water":"Eau","health-steps":"Pas","health-sleep":"Sommeil","health-notes":"Notes","health-coach":"Coach","health-lexicon":"Lexique"},
  },
  es: {
    title: "Salud", subtitle: "Tu diario, tu alimentación y tu entrenador de salud.",
    topics: "Temas de salud", sections: "Secciones de salud",
    groups: {overview:["Resumen","Tu día"],nutrition:["Nutrición","Comidas, recetas y más"],daily:["Hábitos diarios","Agua, pasos, sueño"],knowledge:["Guía y conocimiento","Preguntas y glosario"]},
    views: {"health-overview":"Resumen","health-food":"Comidas","health-meals":"Recetas","health-calories":"Calorías","health-supplements":"Suplementos","health-water":"Agua","health-steps":"Pasos","health-sleep":"Sueño","health-notes":"Notas","health-coach":"Entrenador","health-lexicon":"Glosario"},
  },
  it: {
    title: "Salute", subtitle: "Il tuo diario, l’alimentazione e il tuo coach della salute.",
    topics: "Argomenti di salute", sections: "Sezioni di salute",
    groups: {overview:["Panoramica","La tua giornata"],nutrition:["Alimentazione","Pasti, ricette e altro"],daily:["Abitudini quotidiane","Acqua, passi, sonno"],knowledge:["Coach e conoscenze","Domande e glossario"]},
    views: {"health-overview":"Panoramica","health-food":"Pasti","health-meals":"Ricette","health-calories":"Calorie","health-supplements":"Integratori","health-water":"Acqua","health-steps":"Passi","health-sleep":"Sonno","health-notes":"Note","health-coach":"Coach","health-lexicon":"Glossario"},
  },
  pl: {
    title: "Zdrowie", subtitle: "Twój dziennik, odżywianie i trener zdrowia.",
    topics: "Tematy zdrowotne", sections: "Sekcje zdrowia",
    groups: {overview:["Przegląd","Twój dzień"],nutrition:["Odżywianie","Posiłki, przepisy i więcej"],daily:["Codzienne nawyki","Woda, kroki, sen"],knowledge:["Trener i wiedza","Pytania i słownik"]},
    views: {"health-overview":"Przegląd","health-food":"Posiłki","health-meals":"Przepisy","health-calories":"Kalorie","health-supplements":"Suplementy","health-water":"Woda","health-steps":"Kroki","health-sleep":"Sen","health-notes":"Notatki","health-coach":"Trener","health-lexicon":"Słownik"},
  },
  uk: {
    title: "Здоров’я", subtitle: "Твій щоденник, харчування й тренер зі здоров’я.",
    topics: "Теми здоров’я", sections: "Розділи здоров’я",
    groups: {overview:["Огляд","Твій день"],nutrition:["Харчування","Їжа, рецепти й інше"],daily:["Щоденні звички","Вода, кроки, сон"],knowledge:["Тренер і знання","Запитання та словник"]},
    views: {"health-overview":"Огляд","health-food":"Їжа","health-meals":"Рецепти","health-calories":"Калорії","health-supplements":"Добавки","health-water":"Вода","health-steps":"Кроки","health-sleep":"Сон","health-notes":"Нотатки","health-coach":"Тренер","health-lexicon":"Словник"},
  },
  ru: {
    title: "Здоровье", subtitle: "Твой дневник, питание и тренер по здоровью.",
    topics: "Темы о здоровье", sections: "Разделы о здоровье",
    groups: {overview:["Обзор","Твой день"],nutrition:["Питание","Еда, рецепты и другое"],daily:["Ежедневные привычки","Вода, шаги, сон"],knowledge:["Тренер и знания","Вопросы и словарь"]},
    views: {"health-overview":"Обзор","health-food":"Еда","health-meals":"Рецепты","health-calories":"Калории","health-supplements":"Добавки","health-water":"Вода","health-steps":"Шаги","health-sleep":"Сон","health-notes":"Заметки","health-coach":"Тренер","health-lexicon":"Словарь"},
  },
};
