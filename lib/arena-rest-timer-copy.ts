import type { HomeLanguage } from "./home-locale";

type RestCopy = readonly [
  heading: string, remaining: string, duration: string, seconds: string, start: string,
  pause: string, resume: string, restart: string, reset: string, ready: string, done: string,
];

export const restTimerCopy = {
  de: ["Pausentimer", "Verbleibende Zeit", "Pausendauer", "{n} s", "Starten", "Anhalten", "Fortsetzen", "Neu starten", "Zurücksetzen", "Nimm dir so viel Pause, wie du brauchst.", "Pause vorbei. Mach weiter, wenn du bereit bist."],
  en: ["Rest timer", "Time remaining", "Rest duration", "{n} s", "Start", "Pause", "Resume", "Restart", "Reset", "Take as much rest as you need.", "Rest is over. Continue when you’re ready."],
  tr: ["Dinlenme zamanlayıcısı", "Kalan süre", "Dinlenme süresi", "{n} sn.", "Başlat", "Duraklat", "Devam et", "Yeniden başlat", "Sıfırla", "İhtiyacın kadar dinlen.", "Dinlenme süresi doldu. Hazır olduğunda devam et."],
  ar: ["مؤقّت الراحة", "الوقت المتبقي", "مدة الراحة", "{n} ث", "ابدأ", "إيقاف مؤقت", "متابعة", "إعادة البدء", "إعادة الضبط", "خذ من الراحة ما تحتاج إليه.", "انتهى وقت الراحة. تابع عندما تكون مستعدًا."],
  fr: ["Minuteur de repos", "Temps restant", "Durée du repos", "{n} s", "Démarrer", "Mettre en pause", "Reprendre", "Redémarrer", "Réinitialiser", "Prends le temps de repos dont tu as besoin.", "Temps de repos écoulé. Reprends quand tu es prêt."],
  es: ["Temporizador de descanso", "Tiempo restante", "Duración del descanso", "{n} s", "Empezar", "Pausar", "Reanudar", "Reiniciar", "Restablecer", "Descansa el tiempo que necesites.", "Terminó el descanso. Continúa cuando estés listo."],
  it: ["Timer di recupero", "Tempo rimanente", "Durata del recupero", "{n} s", "Avvia", "Metti in pausa", "Riprendi", "Ricomincia", "Azzera", "Prenditi tutto il tempo di recupero che ti serve.", "Il recupero è finito. Continua quando ti senti pronto."],
  pl: ["Minutnik przerwy", "Pozostały czas", "Czas przerwy", "{n} s", "Uruchom", "Wstrzymaj", "Wznów", "Zacznij od nowa", "Zresetuj", "Odpoczywaj tyle, ile potrzebujesz.", "Przerwa minęła. Wróć do ćwiczeń, gdy poczujesz gotowość."],
  uk: ["Таймер відпочинку", "Залишилося часу", "Тривалість відпочинку", "{n} с", "Почати", "Призупинити", "Продовжити", "Почати знову", "Скинути", "Відпочивай стільки, скільки потрібно.", "Час відпочинку минув. Продовжуй, коли відчуєш готовність."],
  ru: ["Таймер отдыха", "Оставшееся время", "Длительность отдыха", "{n} с", "Начать", "Приостановить", "Продолжить", "Начать заново", "Сбросить", "Отдыхай столько, сколько нужно.", "Время отдыха вышло. Продолжай, когда почувствуешь готовность."],
} as const satisfies Record<HomeLanguage, RestCopy>;
