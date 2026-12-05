import type { HomeLanguage } from "./home-locale";
import type { Quest28Choice } from "./quest28.mjs";

type Copy = {
  title: string; summary: string; privacy: string; unavailable: string; error: string;
  start: string; shortCount: string; count: string; ended: string; progress: string;
  weeks: string; week: string; days: string; day: string; empty: string;
  prompt: string; today: string; undo: string; reflection: string;
  confirm: string; keep: string; remove: string; reset: string;
};
type Phase = readonly [title: string, hint: string];
type LocaleCopy = { copy: Copy; choices: Record<Quest28Choice, string>; phases: readonly [Phase, Phase, Phase, Phase] };

function locale(
  copy: Copy,
  [movement, preparation, rest]: readonly [string, string, string],
  phases: LocaleCopy["phases"],
): LocaleCopy {
  return { copy, choices: { movement, preparation, rest }, phases };
}

export const QUEST28_COPY = {
  de: locale({
    title: "28-Tage-Quest", summary: "Vier Wochen für deine Routine. Bewegung, Vorbereitung und Erholung zählen gleich. Kein zusätzliches Workout nötig.",
    privacy: "Nur in diesem Browser gespeichert. Keine XP, keine Nachweise und kein Einfluss auf deine anderen Quests.",
    unavailable: "Lokales Speichern ist in diesem Browser nicht verfügbar.", error: "Der Check-in konnte nicht auf diesem Gerät gespeichert werden.",
    start: "Heute starten", shortCount: "{done}/28 Check-ins", count: "{done} von 28 Check-ins", ended: "Zeitraum beendet", progress: "Gespeicherte Check-ins",
    weeks: "Quest-Woche auswählen", week: "Woche {n}", days: "Tage in Woche {n}", day: "Tag {n}: {state}", empty: "kein Check-in",
    prompt: "Tag {n}: Was hat heute gepasst?", today: "Heutiger Check-in", undo: "Check-in zurücknehmen", reflection: "Auch mit freien Tagen kannst du auf deine Fortschritte zurückblicken.",
    confirm: "Deinen Plan und alle Check-ins auf diesem Gerät löschen?", keep: "Behalten", remove: "Plan löschen", reset: "28-Tage-Plan zurücksetzen",
  }, ["Bewegt", "Vorbereitet", "Erholt"], [
    ["Ankommen", "Such dir einen passenden Zeitpunkt für Bewegung. Auch ein Spaziergang oder bewusstes Erholen zählt."],
    ["Rhythmus finden", "Wiederhole etwas, das letzte Woche gut gepasst hat. Plane freie Tage genauso bewusst wie Sporttage."],
    ["Dranbleiben", "Halte deine Routine machbar. An vollen Tagen reicht es, den nächsten Schritt vorzubereiten."],
    ["Mitnehmen", "Überleg dir am Ende der Woche, welche Gewohnheit du nach der Quest beibehalten möchtest."],
  ]),
  en: locale({
    title: "28-day quest", summary: "Four weeks to build a routine. Movement, preparation and rest all count. No extra workout needed.",
    privacy: "Saved only in this browser. No XP awarded, no proof required, and no effect on your other quests.",
    unavailable: "This browser does not support local saving.", error: "Your check-in could not be saved on this device.",
    start: "Start today", shortCount: "{done}/28 check-ins", count: "{done} of 28 check-ins", ended: "Quest period ended", progress: "Saved check-ins",
    weeks: "Choose quest week", week: "Week {n}", days: "Days in week {n}", day: "Day {n}: {state}", empty: "no check-in",
    prompt: "Day {n}: What worked for you today?", today: "Today’s check-in", undo: "Undo check-in", reflection: "You can look back on your progress even if you took days off.",
    confirm: "Delete your plan and all check-ins on this device?", keep: "Keep plan", remove: "Delete plan", reset: "Reset 28-day plan",
  }, ["Moved", "Prepared", "Rested"], [
    ["Get started", "Find a time that suits you. A walk or intentional rest counts too."],
    ["Find your rhythm", "Repeat what worked last week. Plan rest days just as deliberately as training days."],
    ["Keep going", "Keep it manageable. On busy days, preparing for the next step is enough."],
    ["Take it forward", "At the end of the week, choose a habit you want to keep after the quest."],
  ]),
  tr: locale({
    title: "28 günlük görev", summary: "Rutinini oluşturmak için dört hafta. Hareket, hazırlık ve dinlenme eşit sayılır. Ek antrenman gerekmez.",
    privacy: "Yalnızca bu tarayıcıda saklanır. XP kazandırmaz, kanıt gerekmez ve diğer görevlerin etkilenmez.",
    unavailable: "Bu tarayıcı yerel kaydı desteklemiyor.", error: "Günlük kaydın bu cihaza kaydedilemedi.",
    start: "Bugün başla", shortCount: "{done}/28 günlük kayıt", count: "28 kaydın {done} tanesi tamamlandı", ended: "Görev süresi bitti", progress: "Tamamlanan günlük kayıtlar",
    weeks: "Görev haftasını seç", week: "{n}. hafta", days: "{n}. haftanın günleri", day: "{n}. gün: {state}", empty: "kayıt yok",
    prompt: "{n}. gün: Bugün sana ne uydu?", today: "Bugünün kaydı", undo: "Kaydı geri al", reflection: "Ara verdiğin günler olsa da ilerlemene dönüp bakabilirsin.",
    confirm: "Bu cihazdaki planın ve tüm günlük kayıtların silinsin mi?", keep: "Planı sakla", remove: "Planı sil", reset: "28 günlük planı sıfırla",
  }, ["Hareket ettim", "Hazırlandım", "Dinlendim"], [
    ["Başlangıç", "Sana uygun bir zaman seç. Yürüyüş veya bilinçli dinlenme de sayılır."],
    ["Ritmini bul", "Geçen hafta işe yarayanı tekrarla. Dinlenme günlerini de antrenman günleri gibi planla."],
    ["Devam et", "Rutinini uygulanabilir tut. Yoğun günlerde bir sonraki adıma hazırlanmak yeterli."],
    ["Alışkanlığı sürdür", "Hafta sonunda görevden sonra devam ettirmek istediğin bir alışkanlığı seç."],
  ]),
  ar: locale({
    title: "مهمة ٢٨ يومًا", summary: "أربعة أسابيع لبناء روتينك. للحركة والاستعداد والراحة القيمة نفسها. لا حاجة إلى تمرين إضافي.",
    privacy: "يُحفظ التقدم في هذا المتصفح فقط. لا نقاط خبرة ولا إثبات، ولا تأثير على مهامك الأخرى.",
    unavailable: "الحفظ المحلي غير متاح في هذا المتصفح.", error: "تعذّر حفظ تسجيلك اليومي على هذا الجهاز.",
    start: "ابدأ اليوم", shortCount: "{done} من ٢٨ تسجيلًا", count: "{done} من ٢٨ تسجيلًا يوميًا", ended: "انتهت مدة المهمة", progress: "التسجيلات اليومية المحفوظة",
    weeks: "اختر أسبوع المهمة", week: "الأسبوع {n}", days: "أيام الأسبوع {n}", day: "اليوم {n}: {state}", empty: "لا تسجيل",
    prompt: "اليوم {n}: ما الذي ناسبك اليوم؟", today: "تسجيل اليوم", undo: "تراجع عن التسجيل", reflection: "يمكنك مراجعة تقدمك حتى لو أخذت أيام راحة.",
    confirm: "هل تريد حذف خطتك وكل تسجيلاتها من هذا الجهاز؟", keep: "احتفظ بالخطة", remove: "احذف الخطة", reset: "إعادة ضبط خطة ٢٨ يومًا",
  }, ["تحرّكت", "استعددت", "استرحت"], [
    ["البداية", "اختر الوقت الذي يناسبك. المشي أو تخصيص وقت للراحة يُحسب أيضًا."],
    ["اعثر على إيقاعك", "كرّر ما ناسبك الأسبوع الماضي. خطّط لأيام الراحة كما تخطّط لأيام التدريب."],
    ["واصل", "اختر روتينًا تستطيع الالتزام به. في الأيام المزدحمة يكفي الاستعداد للخطوة التالية."],
    ["حافظ على العادة", "في نهاية الأسبوع، اختر عادة تودّ الاستمرار عليها بعد انتهاء المهمة."],
  ]),
  fr: locale({
    title: "Quête de 28 jours", summary: "Quatre semaines pour créer une routine. Bouger, se préparer et se reposer comptent autant. Pas de séance supplémentaire.",
    privacy: "Enregistré uniquement dans ce navigateur. Ni XP ni justificatif, et aucun effet sur tes autres quêtes.",
    unavailable: "Le stockage local est indisponible dans ce navigateur.", error: "Impossible d’enregistrer ton suivi sur cet appareil.",
    start: "Commencer aujourd’hui", shortCount: "{done}/28 bilans", count: "{done} bilans sur 28", ended: "Période terminée", progress: "Bilans enregistrés",
    weeks: "Choisir la semaine", week: "Semaine {n}", days: "Jours de la semaine {n}", day: "Jour {n} : {state}", empty: "pas de bilan",
    prompt: "Jour {n} : qu’est-ce qui t’a convenu aujourd’hui ?", today: "Bilan du jour", undo: "Annuler le bilan", reflection: "Tu peux revoir tes progrès, même si tu as pris des jours de repos.",
    confirm: "Supprimer ton plan et tous tes bilans sur cet appareil ?", keep: "Garder le plan", remove: "Supprimer le plan", reset: "Réinitialiser le plan de 28 jours",
  }, ["Actif", "Préparé", "Repos"], [
    ["Démarrer", "Choisis un moment qui te convient. Une promenade ou du repos volontaire compte aussi."],
    ["Trouver son rythme", "Répète ce qui a fonctionné la semaine dernière. Planifie aussi tes jours de repos."],
    ["Continuer", "Garde une routine réaliste. Les jours chargés, préparer la prochaine étape suffit."],
    ["Garder une habitude", "En fin de semaine, choisis l’habitude que tu veux garder après la quête."],
  ]),
  es: locale({
    title: "Reto de 28 días", summary: "Cuatro semanas para crear tu rutina. Moverte, prepararte y descansar cuentan por igual. No hace falta entrenar más.",
    privacy: "Se guarda solo en este navegador. No da XP, no pide pruebas y no afecta a tus otros retos.",
    unavailable: "Este navegador no permite guardar datos localmente.", error: "No se pudo guardar tu registro en este dispositivo.",
    start: "Empezar hoy", shortCount: "{done}/28 registros", count: "{done} de 28 registros", ended: "Periodo terminado", progress: "Registros guardados",
    weeks: "Elegir semana", week: "Semana {n}", days: "Días de la semana {n}", day: "Día {n}: {state}", empty: "sin registro",
    prompt: "Día {n}: ¿Qué te vino bien hoy?", today: "Registro de hoy", undo: "Deshacer registro", reflection: "Puedes revisar tu progreso aunque hayas tomado días de descanso.",
    confirm: "¿Borrar tu plan y todos sus registros de este dispositivo?", keep: "Conservar el plan", remove: "Borrar el plan", reset: "Reiniciar el plan de 28 días",
  }, ["Me moví", "Me preparé", "Descansé"], [
    ["Empezar", "Busca un momento que te venga bien. Un paseo o descansar a propósito también cuenta."],
    ["Encontrar tu ritmo", "Repite lo que te funcionó la semana pasada. Planifica los días de descanso igual que los de entrenamiento."],
    ["Seguir", "Mantén una rutina realista. En días ocupados basta con preparar el siguiente paso."],
    ["Conservar un hábito", "Al final de la semana, elige el hábito que quieras mantener después del reto."],
  ]),
  it: locale({
    title: "Sfida di 28 giorni", summary: "Quattro settimane per creare una routine. Movimento, preparazione e riposo valgono allo stesso modo. Non serve un allenamento in più.",
    privacy: "Salvato solo in questo browser. Niente XP o prove: le altre sfide non cambiano.",
    unavailable: "Il salvataggio locale non è disponibile in questo browser.", error: "Non è stato possibile salvare la registrazione su questo dispositivo.",
    start: "Inizia oggi", shortCount: "{done}/28 registrazioni", count: "{done} registrazioni su 28", ended: "Periodo concluso", progress: "Registrazioni salvate",
    weeks: "Scegli la settimana", week: "Settimana {n}", days: "Giorni della settimana {n}", day: "Giorno {n}: {state}", empty: "nessuna registrazione",
    prompt: "Giorno {n}: cosa ha funzionato oggi?", today: "Registrazione di oggi", undo: "Annulla registrazione", reflection: "Puoi ripercorrere i tuoi progressi anche se hai preso giorni di riposo.",
    confirm: "Eliminare il piano e tutte le registrazioni da questo dispositivo?", keep: "Mantieni il piano", remove: "Elimina il piano", reset: "Azzera il piano di 28 giorni",
  }, ["Movimento", "Preparazione", "Riposo"], [
    ["Iniziare", "Scegli un momento adatto a te. Conta anche una passeggiata o il riposo programmato."],
    ["Trovare il ritmo", "Ripeti ciò che ha funzionato la scorsa settimana. Pianifica anche i giorni di riposo."],
    ["Continuare", "Mantieni una routine realistica. Nelle giornate piene basta preparare il prossimo passo."],
    ["Mantenere l’abitudine", "A fine settimana, scegli un’abitudine da portare avanti dopo la sfida."],
  ]),
  pl: locale({
    title: "Wyzwanie 28 dni", summary: "Cztery tygodnie na zbudowanie rutyny. Ruch, przygotowanie i odpoczynek liczą się tak samo. Nie potrzebujesz dodatkowego treningu.",
    privacy: "Zapis tylko w tej przeglądarce. Bez XP i dowodów, bez wpływu na inne zadania.",
    unavailable: "Zapis lokalny jest w tej przeglądarce niedostępny.", error: "Nie udało się zapisać wpisu na tym urządzeniu.",
    start: "Zacznij dziś", shortCount: "{done}/28 wpisów", count: "{done} z 28 wpisów", ended: "Koniec wyzwania", progress: "Zapisane wpisy",
    weeks: "Wybierz tydzień", week: "Tydzień {n}", days: "Dni tygodnia {n}", day: "Dzień {n}: {state}", empty: "brak wpisu",
    prompt: "Dzień {n}: Co Ci dziś pasowało?", today: "Dzisiejszy wpis", undo: "Cofnij wpis", reflection: "Możesz wrócić do swoich postępów, nawet jeśli zdarzały się dni odpoczynku.",
    confirm: "Usunąć plan i wszystkie wpisy z tego urządzenia?", keep: "Zachowaj plan", remove: "Usuń plan", reset: "Zresetuj plan 28 dni",
  }, ["Ruch", "Przygotowanie", "Odpoczynek"], [
    ["Zacznij", "Znajdź dogodną porę. Spacer lub świadomy odpoczynek też się liczy."],
    ["Znajdź rytm", "Powtórz to, co sprawdziło się w zeszłym tygodniu. Zaplanuj również dni odpoczynku."],
    ["Kontynuuj", "Dopasuj rutynę do swoich możliwości. W zabiegane dni wystarczy przygotować kolejny krok."],
    ["Zachowaj nawyk", "Na koniec tygodnia wybierz nawyk, który chcesz zachować po wyzwaniu."],
  ]),
  uk: locale({
    title: "Завдання на 28 днів", summary: "Чотири тижні для формування звички. Рух, підготовка й відпочинок однаково важливі. Додаткове тренування не потрібне.",
    privacy: "Зберігається лише в цьому браузері. Без XP та підтверджень; інші завдання не змінюються.",
    unavailable: "У цьому браузері недоступне локальне збереження.", error: "Не вдалося зберегти запис на цьому пристрої.",
    start: "Почати сьогодні", shortCount: "{done}/28 записів", count: "{done} із 28 записів", ended: "Період завершено", progress: "Збережені записи",
    weeks: "Обрати тиждень", week: "Тиждень {n}", days: "Дні тижня {n}", day: "День {n}: {state}", empty: "немає запису",
    prompt: "День {n}: Що підійшло тобі сьогодні?", today: "Сьогоднішній запис", undo: "Скасувати запис", reflection: "Можна переглянути свій прогрес, навіть якщо були дні відпочинку.",
    confirm: "Видалити план і всі його записи з цього пристрою?", keep: "Залишити план", remove: "Видалити план", reset: "Скинути план на 28 днів",
  }, ["Рух", "Підготовка", "Відпочинок"], [
    ["Початок", "Обери зручний час. Прогулянка або свідомий відпочинок теж зараховуються."],
    ["Знайди свій ритм", "Повтори те, що спрацювало минулого тижня. Плануй і дні відпочинку."],
    ["Продовжуй", "Підтримуй посильний ритм. У зайняті дні достатньо підготувати наступний крок."],
    ["Збережи звичку", "Наприкінці тижня обери звичку, яку хочеш залишити після завдання."],
  ]),
  ru: locale({
    title: "Квест на 28 дней", summary: "Четыре недели, чтобы выработать привычку. Движение, подготовка и отдых равноценны. Дополнительная тренировка не нужна.",
    privacy: "Сохраняется только в этом браузере. Без XP и подтверждений, без влияния на другие квесты.",
    unavailable: "Локальное сохранение в этом браузере недоступно.", error: "Не удалось сохранить отметку на этом устройстве.",
    start: "Начать сегодня", shortCount: "{done}/28 отметок", count: "{done} из 28 отметок", ended: "Период завершён", progress: "Сохранённые отметки",
    weeks: "Выбрать неделю", week: "Неделя {n}", days: "Дни недели {n}", day: "День {n}: {state}", empty: "нет отметки",
    prompt: "День {n}: Что тебе подошло сегодня?", today: "Сегодняшняя отметка", undo: "Отменить отметку", reflection: "Можно посмотреть на свой прогресс, даже если ты брал дни отдыха.",
    confirm: "Удалить план и все отметки с этого устройства?", keep: "Оставить план", remove: "Удалить план", reset: "Сбросить план на 28 дней",
  }, ["Движение", "Подготовка", "Отдых"], [
    ["Начать", "Найди удобное время. Прогулка или время, отведённое на отдых, тоже считаются."],
    ["Найти ритм", "Повтори то, что подошло на прошлой неделе. Планируй дни отдыха так же, как тренировки."],
    ["Продолжать", "Пусть режим остаётся посильным. В загруженные дни достаточно подготовить следующий шаг."],
    ["Сохранить привычку", "В конце недели выбери привычку, которую хочешь сохранить после квеста."],
  ]),
} satisfies Record<HomeLanguage, LocaleCopy>;

export function quest28Text(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (original, name: string) => values[name] ?? original);
}
