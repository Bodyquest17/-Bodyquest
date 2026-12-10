export const HOME_LANGUAGE_KEY = "bodyquest.locale";

export const HOME_LANGUAGE_OPTIONS = [
  ["de", "Deutsch"],
  ["en", "English"],
  ["tr", "Türkçe"],
  ["ar", "العربية"],
  ["fr", "Français"],
  ["es", "Español"],
  ["it", "Italiano"],
  ["pl", "Polski"],
  ["uk", "Українська"],
  ["ru", "Русский"],
] as const;

export type HomeLanguage = (typeof HOME_LANGUAGE_OPTIONS)[number][0];

type HomeCopy = {
  welcome: string;
  loading: string;
  progress: string;
  language: string;
  headline: string;
  summary: string;
  start: string;
  signIn: string;
};

export const HOME_COPY: Record<HomeLanguage, HomeCopy> = {
  de: {
    welcome: "Hallo",
    loading: "BodyQuest startet …",
    progress: "Ladefortschritt",
    language: "Sprache",
    headline: "Jede Mission bringt dich deinem Ziel näher!",
    summary: "Tägliche Missionen, die zu deinem Ziel passen. Sammle XP, steige im Level auf und verfolge deinen Fortschritt.",
    start: "Jetzt starten",
    signIn: "Anmelden",
  },
  en: {
    welcome: "Hello",
    loading: "Loading BodyQuest…",
    progress: "Loading progress",
    language: "Language",
    headline: "Every mission brings you closer to your goal!",
    summary: "Get daily missions that match your goal. Earn XP, level up, and track your progress.",
    start: "Get started",
    signIn: "Sign in",
  },
  tr: {
    welcome: "Merhaba",
    loading: "BodyQuest açılıyor…",
    progress: "Yükleme ilerlemesi",
    language: "Dil",
    headline: "Her görev seni hedefine bir adım daha yaklaştırır!",
    summary: "Hedefine uygun günlük görevler. XP kazan, seviye atla ve ilerlemeni takip et.",
    start: "Hemen başla",
    signIn: "Giriş yap",
  },
  ar: {
    welcome: "مرحبًا",
    loading: "جارٍ تحميل BodyQuest…",
    progress: "تقدّم التحميل",
    language: "اللغة",
    headline: "كل مهمة تقرّبك من هدفك!",
    summary: "مهام يومية تناسب هدفك. اجمع نقاط الخبرة، وارتقِ إلى مستويات أعلى، وتابع تقدّمك.",
    start: "ابدأ الآن",
    signIn: "تسجيل الدخول",
  },
  fr: {
    welcome: "Bonjour",
    loading: "Chargement de BodyQuest…",
    progress: "Progression du chargement",
    language: "Langue",
    headline: "Chaque mission te rapproche de ton objectif !",
    summary: "Des missions quotidiennes adaptées à ton objectif. Gagne des XP, monte de niveau et suis tes progrès.",
    start: "Commencer",
    signIn: "Se connecter",
  },
  es: {
    welcome: "Hola",
    loading: "Cargando BodyQuest…",
    progress: "Progreso de carga",
    language: "Idioma",
    headline: "¡Cada misión te acerca a tu objetivo!",
    summary: "Misiones diarias adaptadas a tu objetivo. Gana XP, sube de nivel y sigue tus progresos.",
    start: "Empezar",
    signIn: "Iniciar sesión",
  },
  it: {
    welcome: "Ciao",
    loading: "Caricamento di BodyQuest…",
    progress: "Avanzamento del caricamento",
    language: "Lingua",
    headline: "Ogni missione ti avvicina al tuo obiettivo!",
    summary: "Missioni quotidiane adatte al tuo obiettivo. Guadagna XP, sali di livello e segui i tuoi progressi.",
    start: "Inizia ora",
    signIn: "Accedi",
  },
  pl: {
    welcome: "Cześć",
    loading: "Ładowanie BodyQuest…",
    progress: "Postęp ładowania",
    language: "Język",
    headline: "Każda misja przybliża cię do celu!",
    summary: "Codzienne misje dopasowane do twojego celu. Zdobywaj XP, awansuj na kolejne poziomy i śledź swoje postępy.",
    start: "Zacznij teraz",
    signIn: "Zaloguj się",
  },
  uk: {
    welcome: "Привіт",
    loading: "Завантаження BodyQuest…",
    progress: "Хід завантаження",
    language: "Мова",
    headline: "Кожна місія наближає тебе до мети!",
    summary: "Щоденні місії відповідно до твоєї мети. Збирай очки досвіду, переходь на нові рівні та відстежуй свій прогрес.",
    start: "Почати",
    signIn: "Увійти",
  },
  ru: {
    welcome: "Привет",
    loading: "Загрузка BodyQuest…",
    progress: "Ход загрузки",
    language: "Язык",
    headline: "Каждая миссия приближает тебя к цели!",
    summary: "Ежедневные миссии по твоей цели. Зарабатывай очки опыта, повышай уровень и следи за своим прогрессом.",
    start: "Начать",
    signIn: "Войти",
  },
};

export function isHomeLanguage(value: string): value is HomeLanguage {
  return HOME_LANGUAGE_OPTIONS.some(([language]) => language === value);
}

export function selectHomeLanguage(stored: string | null, preferred: readonly string[]): HomeLanguage {
  if (stored && isHomeLanguage(stored)) return stored;
  for (const tag of preferred) {
    const base = tag.trim().toLowerCase().split("-")[0];
    if (isHomeLanguage(base)) return base;
  }
  return "en";
}

export function homeDirection(language: HomeLanguage): "rtl" | "ltr" {
  return language === "ar" ? "rtl" : "ltr";
}

export function formatHomeProgress(language: HomeLanguage, progress: number): string {
  return new Intl.NumberFormat(language, { style: "percent", maximumFractionDigits: 0 }).format(progress / 100);
}


/** Decorative intro only: extra greetings do not add full home/app translations. */
export const INTRO_GREETINGS = [
  ["de", HOME_COPY.de.welcome],
  ["en", HOME_COPY.en.welcome],
  ["fr", HOME_COPY.fr.welcome],
  ["es", HOME_COPY.es.welcome],
  ["it", HOME_COPY.it.welcome],
  ["el", "Γεια σου"],
  ["tr", HOME_COPY.tr.welcome],
  ["ar", HOME_COPY.ar.welcome],
  ["pl", HOME_COPY.pl.welcome],
  ["uk", HOME_COPY.uk.welcome],
  ["ru", HOME_COPY.ru.welcome],
  ["pt", "Olá"],
  ["nl", "Hoi"],
  ["ja", "こんにちは"],
] as const;

/** A fixed visual sequence; the loading duration and accessible locale are independent. */
export function introGreeting(progress: number) {
  const count = INTRO_GREETINGS.length;
  const safeProgress = Number.isFinite(progress) ? Math.min(100, Math.max(0, progress)) : 0;
  const [language, text] = INTRO_GREETINGS[Math.min(count - 1, Math.floor(safeProgress * count / 100))];
  return { language, text, direction: language === "ar" ? "rtl" as const : "ltr" as const };
}
