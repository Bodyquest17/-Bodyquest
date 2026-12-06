import type { HomeLanguage } from "./home-locale";

type ProfileCopy = readonly [
  title: string, subtitle: string, navigation: string, overview: string,
  about: string, training: string, nutrition: string, social: string, privacy: string,
  notifications: string,
];

export const profileNavigationCopy = {
  de: ["Mein Profil", "Deine Daten sind standardmäßig privat.", "Profilbereiche", "Übersicht", "Über mich", "Training", "Ernährung", "Social Media", "Privatsphäre", "Privatsphäre & Benachrichtigungen"],
  en: ["My profile", "Your data is private by default.", "Profile sections", "Overview", "About me", "Training", "Nutrition", "Social media", "Privacy", "Privacy & notifications"],
  tr: ["Profilim", "Verilerin varsayılan olarak gizlidir.", "Profil bölümleri", "Genel bakış", "Hakkımda", "Antrenman", "Beslenme", "Sosyal medya", "Gizlilik", "Gizlilik ve bildirimler"],
  ar: ["ملفي الشخصي", "بياناتك خاصة بشكل افتراضي.", "أقسام الملف الشخصي", "نظرة عامة", "نبذة عني", "التدريب", "التغذية", "التواصل الاجتماعي", "الخصوصية", "الخصوصية والإشعارات"],
  fr: ["Mon profil", "Tes données sont privées par défaut.", "Rubriques du profil", "Vue d’ensemble", "À propos de moi", "Entraînement", "Alimentation", "Réseaux sociaux", "Confidentialité", "Confidentialité et notifications"],
  es: ["Mi perfil", "Tus datos son privados por defecto.", "Secciones del perfil", "Resumen", "Sobre mí", "Entrenamiento", "Nutrición", "Redes sociales", "Privacidad", "Privacidad y notificaciones"],
  it: ["Il mio profilo", "I tuoi dati sono privati per impostazione predefinita.", "Sezioni del profilo", "Panoramica", "Su di me", "Allenamento", "Alimentazione", "Social media", "Privacy", "Privacy e notifiche"],
  pl: ["Mój profil", "Twoje dane są domyślnie prywatne.", "Sekcje profilu", "Przegląd", "O mnie", "Trening", "Odżywianie", "Media społecznościowe", "Prywatność", "Prywatność i powiadomienia"],
  uk: ["Мій профіль", "Твої дані за замовчуванням приватні.", "Розділи профілю", "Огляд", "Про мене", "Тренування", "Харчування", "Соцмережі", "Конфіденційність", "Конфіденційність і сповіщення"],
  ru: ["Мой профиль", "Твои данные по умолчанию закрыты.", "Разделы профиля", "Обзор", "Обо мне", "Тренировки", "Питание", "Соцсети", "Конфиденциальность", "Конфиденциальность и уведомления"],
} as const satisfies Record<HomeLanguage, ProfileCopy>;
