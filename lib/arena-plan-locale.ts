import type { HomeLanguage } from "./home-locale";

export const ARENA_PLAN_SECTIONS = ["home","gym","calisthenics","mobility","cardio","regeneration"] as const;
export type ArenaPlanSection = typeof ARENA_PLAN_SECTIONS[number];

type Copy = readonly [
  summary:string, intro:string, group:string, home:string, gym:string, mobility:string, cardio:string, recovery:string,
  choose:string, list:string, start:string, done:string, back:string, step:string, previous:string, next:string,
  finish:string, unavailable:string, count:string, practice:string, completeNote:string, timingNote:string,
];

export const ARENA_PLAN_COPY: Record<HomeLanguage,Copy> = {
  de: ["Workout-Vorlagen","Fertige Pläne für jeden Bereich. Du siehst nur die Auswahl der gewählten Kategorie.","Planbereiche","Zuhause","Gym","Mobilität","Cardio","Regeneration","Vorlage wählen","Übungen dieser Vorlage","Plan starten","Plan beendet","Zur Planauswahl","Schritt {step} von {total} · {time} als Richtwert","Vorherige Übung","Nächste Übung","Plan beenden","Dieser Plan ist gerade nicht verfügbar.","{count} fertige Pläne · Du bestimmst das Tempo.","Arbeite kontrolliert und nur so weit, wie es angenehm bleibt. Pausen sind jederzeit möglich.","Kein Trainingseintrag und keine XP. Dein eigener Workout-Entwurf bleibt unverändert.","Die Zeiten sind Vorschläge. Der Plan speichert nichts und vergibt keine XP."],
  en: ["Workout templates","Ready-made plans. Pick a category to see its plans.","Plan categories","At home","Gym","Mobility","Cardio","Recovery","Choose a template","Exercises in this plan","Start plan","Plan complete","Back to plans","Step {step} of {total} · suggested time: {time}","Previous exercise","Next exercise","Finish plan","This plan is currently unavailable.","{count} ready-made plans · Go at your own pace.","Move with control and stay within a comfortable range. Take breaks whenever you need.","No workout is logged and no XP is awarded. Your workout draft stays unchanged.","Times are suggestions. This plan saves nothing and does not award XP."],
  tr: ["Antrenman şablonları","Hazır planları görmek için bir kategori seç.","Plan kategorileri","Evde","Spor salonu","Mobilite","Kardiyo","Toparlanma","Şablon seç","Bu plandaki egzersizler","Planı başlat","Plan tamamlandı","Planlara dön","{total} adımda {step}. adım · önerilen süre: {time}","Önceki egzersiz","Sonraki egzersiz","Planı bitir","Bu plan şu anda kullanılamıyor.","{count} hazır plan · Kendi temponda ilerle.","Kontrollü hareket et ve rahat ettiğin aralıkta kal. İhtiyaç duyduğunda ara ver.","Antrenman kaydedilmez ve XP verilmez. Antrenman taslağın değişmez.","Süreler öneridir. Plan kayıt yapmaz veya XP vermez."],
  ar: ["قوالب التمارين","اختر فئة لعرض خططها الجاهزة.","فئات الخطط","في المنزل","صالة الرياضة","الحركة والمرونة","تمارين القلب","التعافي","اختر قالبًا","التمارين في هذه الخطة","ابدأ الخطة","اكتملت الخطة","العودة إلى الخطط","الخطوة {step} من {total} · المدة المقترحة: {time}","التمرين السابق","التمرين التالي","إنهاء الخطة","هذه الخطة غير متاحة حاليًا.","{count} خطط جاهزة · تقدّم بالوتيرة التي تناسبك.","تحرّك بتحكّم وفي نطاق مريح. خذ استراحة متى احتجت إليها.","لن يُسجَّل تمرين ولن تُمنح نقاط خبرة. ستبقى مسودة تمرينك دون تغيير.","المدد مقترحة فقط. لا تحفظ هذه الخطة أي شيء ولا تمنح نقاط خبرة."],
  fr: ["Modèles d’entraînement","Choisis une catégorie pour voir ses programmes prêts à l’emploi.","Catégories de programmes","À la maison","En salle","Mobilité","Cardio","Récupération","Choisir un modèle","Exercices de ce programme","Démarrer le programme","Programme terminé","Retour aux programmes","Étape {step} sur {total} · durée conseillée : {time}","Exercice précédent","Exercice suivant","Terminer le programme","Ce programme est actuellement indisponible.","{count} programmes prêts à l’emploi · Avance à ton rythme.","Contrôle le mouvement et reste dans une amplitude confortable. Fais une pause si nécessaire.","Aucune séance enregistrée ni XP attribué. Ton brouillon ne change pas.","Les durées sont indicatives. Ce programme n’enregistre rien et n’attribue pas d’XP."],
  es: ["Plantillas de entrenamiento","Elige una categoría para ver sus planes listos para usar.","Categorías de planes","En casa","Gimnasio","Movilidad","Cardio","Recuperación","Elegir una plantilla","Ejercicios de este plan","Iniciar el plan","Plan completado","Volver a los planes","Paso {step} de {total} · tiempo orientativo: {time}","Ejercicio anterior","Siguiente ejercicio","Finalizar el plan","Este plan no está disponible en este momento.","{count} planes listos para usar · Avanza a tu ritmo.","Muévete con control y dentro de un rango cómodo. Descansa cuando lo necesites.","No se registra el entrenamiento ni se conceden XP. Tu borrador no cambia.","Los tiempos son orientativos. Este plan no guarda nada ni concede XP."],
  it: ["Modelli di allenamento","Scegli una categoria per vedere i suoi programmi pronti.","Categorie di programmi","A casa","In palestra","Mobilità","Cardio","Recupero","Scegli un modello","Esercizi di questo programma","Avvia il programma","Programma completato","Torna ai programmi","Passaggio {step} di {total} · durata indicativa: {time}","Esercizio precedente","Esercizio successivo","Termina il programma","Questo programma non è disponibile al momento.","{count} programmi pronti · Procedi al tuo ritmo.","Muoviti con controllo e mantieni un’ampiezza comoda. Riposa quando ne hai bisogno.","L’allenamento non viene registrato e non ricevi XP. La tua bozza resta invariata.","I tempi sono indicativi. Il programma non salva nulla e non assegna XP."],
  pl: ["Szablony treningowe","Wybierz kategorię, aby zobaczyć gotowe plany.","Kategorie planów","W domu","Siłownia","Mobilność","Cardio","Regeneracja","Wybierz szablon","Ćwiczenia w tym planie","Rozpocznij plan","Plan ukończony","Wróć do planów","Krok {step} z {total} · sugerowany czas: {time}","Poprzednie ćwiczenie","Następne ćwiczenie","Zakończ plan","Ten plan jest obecnie niedostępny.","Gotowe plany: {count} · Ćwicz we własnym tempie.","Poruszaj się w kontrolowany sposób i w wygodnym zakresie. Odpoczywaj w razie potrzeby.","Trening nie zostanie zapisany i nie otrzymasz XP. Szkic treningu pozostaje bez zmian.","Czasy są orientacyjne. Plan niczego nie zapisuje i nie przyznaje XP."],
  uk: ["Шаблони тренувань","Вибери категорію, щоб переглянути готові плани.","Категорії планів","Удома","У залі","Мобільність","Кардіо","Відновлення","Вибрати шаблон","Вправи цього плану","Розпочати план","План завершено","Повернутися до планів","Крок {step} з {total} · орієнтовний час: {time}","Попередня вправа","Наступна вправа","Завершити план","Цей план наразі недоступний.","Готові плани: {count} · Рухайся у своєму темпі.","Рухайся контрольовано та в комфортному діапазоні. За потреби роби паузи.","Тренування не записується, XP не нараховуються. Твоя чернетка не зміниться.","Час орієнтовний. Цей план нічого не зберігає й не нараховує XP."],
  ru: ["Шаблоны тренировок","Выбери категорию, чтобы увидеть готовые планы.","Категории планов","Дома","В зале","Мобильность","Кардио","Восстановление","Выбрать шаблон","Упражнения этого плана","Начать план","План завершён","Вернуться к планам","Шаг {step} из {total} · рекомендуемое время: {time}","Предыдущее упражнение","Следующее упражнение","Завершить план","Этот план сейчас недоступен.","Готовые планы: {count} · Занимайся в своём темпе.","Двигайся подконтрольно и в комфортном диапазоне. Делай перерывы, когда нужно.","Тренировка не записывается, XP не начисляются. Твой черновик не изменится.","Время приблизительное. План ничего не сохраняет и не начисляет XP."],
};

const units:Record<HomeLanguage,readonly [string,string]> = {
  de:["Min.","Sek."],en:["min","sec"],tr:["dk.","sn."],ar:["د","ث"],fr:["min","s"],es:["min","s"],
  it:["min","s"],pl:["min","s"],uk:["хв","с"],ru:["мин","с"],
};

export function arenaPlanNumber(language:HomeLanguage){
  return new Intl.NumberFormat(language==="ar"?"ar-u-nu-arab":language);
}

export function arenaPlanDuration(seconds:number,language:HomeLanguage){
  const [min,sec]=units[language], number=arenaPlanNumber(language);
  const minutes=Math.floor(seconds/60), rest=seconds%60;
  return [minutes>0?`${number.format(minutes)} ${min}`:"",rest||!minutes?`${number.format(rest)} ${sec}`:""].filter(Boolean).join(" ");
}

export const ARENA_PLAN_SEARCH_COPY:Record<HomeLanguage,readonly [string,string,string]> = {
  de:["Trainingspläne suchen","Suche nach Planname, Übung oder Gerät.","Suche löschen"],
  en:["Search workout plans","Search by plan name, exercise, or equipment.","Clear search"],
  tr:["Antrenman planı ara","Plan adı, egzersiz veya ekipmanla ara.","Aramayı temizle"],
  ar:["البحث عن خطط التمرين","ابحث باسم الخطة أو التمرين أو المعدات.","مسح البحث"],
  fr:["Rechercher un programme","Recherche par nom de programme, exercice ou matériel.","Effacer la recherche"],
  es:["Buscar planes de entrenamiento","Busca por nombre del plan, ejercicio o equipo.","Borrar búsqueda"],
  it:["Cerca programmi di allenamento","Cerca per nome del programma, esercizio o attrezzo.","Cancella ricerca"],
  pl:["Szukaj planów treningowych","Szukaj według nazwy planu, ćwiczenia lub sprzętu.","Wyczyść wyszukiwanie"],
  uk:["Пошук планів тренувань","Шукай за назвою плану, вправою чи обладнанням.","Очистити пошук"],
  ru:["Поиск планов тренировок","Ищи по названию плана, упражнению или оборудованию.","Очистить поиск"],
};


export const ARENA_PLAN_DURATION_COPY:Record<HomeLanguage,readonly [string,string,string,string]> = {
  de:["Ungefähre Dauer","Alle Zeiten","Bis {time}","Richtwerte. Plane bei Bedarf zusätzliche Pausen ein."],
  en:["Approximate duration","Any duration","Up to {time}","Times are estimates. Allow extra breaks as needed."],
  tr:["Yaklaşık süre","Tüm süreler","En fazla {time}","Süreler yaklaşık. Gerekirse ek mola ver."],
  ar:["المدة التقريبية","كل المدد","حتى {time}","المدد تقديرية. خذ استراحات إضافية إذا احتجت إليها."],
  fr:["Durée approximative","Toutes les durées","Jusqu’à {time}","Durées indicatives. Prévois des pauses supplémentaires si nécessaire."],
  es:["Duración aproximada","Cualquier duración","Hasta {time}","Los tiempos son orientativos. Haz pausas adicionales si las necesitas."],
  it:["Durata approssimativa","Qualsiasi durata","Fino a {time}","Le durate sono indicative. Fai pause aggiuntive se necessario."],
  pl:["Przybliżony czas","Dowolny czas","Do {time}","Czasy są orientacyjne. W razie potrzeby rób dodatkowe przerwy."],
  uk:["Приблизна тривалість","Будь-яка тривалість","До {time}","Час орієнтовний. За потреби роби додаткові перерви."],
  ru:["Примерная длительность","Любая длительность","До {time}","Время приблизительное. При необходимости делай дополнительные перерывы."],
};


export const ARENA_STARTER_FILTER_COPY:Record<HomeLanguage,readonly [string,string]> = {
  de:["Nur Einstieg und sanfte Pläne","Zeigt Vorlagen, die mit „Einstieg“ oder „Sanft“ gekennzeichnet sind."],
  en:["Beginner and gentle plans only","Shows templates marked as beginner or gentle."],
  tr:["Yalnızca başlangıç ve hafif planlar","Başlangıç veya hafif olarak işaretlenen şablonları gösterir."],
  ar:["خطط المبتدئين والخطط الخفيفة فقط","يعرض القوالب التي تحمل علامة مبتدئ أو خفيف."],
  fr:["Programmes débutants et doux uniquement","Affiche les programmes marqués comme débutants ou doux."],
  es:["Solo planes para principiantes y suaves","Muestra las plantillas marcadas como para principiantes o suaves."],
  it:["Solo piani per principianti e leggeri","Mostra i modelli contrassegnati come adatti ai principianti o leggeri."],
  pl:["Tylko plany dla początkujących i łagodne","Pokazuje plany oznaczone jako dla początkujących lub łagodne."],
  uk:["Лише плани для початківців і легкі плани","Показує плани, позначені як початкові або легкі."],
  ru:["Только планы для новичков и щадящие планы","Показывает планы с отметкой для новичков или щадящие."],
};


export const ARENA_PLAN_RESET_COPY:Record<HomeLanguage,string> = {
  de:"Alle Planfilter zurücksetzen",en:"Reset all plan filters",tr:"Tüm plan filtrelerini sıfırla",
  ar:"إعادة ضبط كل فلاتر الخطط",fr:"Réinitialiser tous les filtres",es:"Restablecer todos los filtros",
  it:"Azzera tutti i filtri",pl:"Wyczyść wszystkie filtry planów",uk:"Скинути всі фільтри планів",ru:"Сбросить все фильтры планов",
};


type VarietyCopy=readonly [
  calisthenics:string,difficulty:string,allLevels:string,
  beginner:string,intermediate:string,advanced:string,hard:string,veryHard:string,
  muscle:string,allMuscles:string,chest:string,back:string,shoulders:string,arms:string,
  torso:string,legs:string,hips:string,neck:string
];
export const ARENA_PLAN_VARIETY_COPY={
  de:["Calisthenics","Schwierigkeit","Alle Schwierigkeitsstufen","Anfänger","Mittel","Fortgeschritten","Schwer","Sehr schwer","Muskelgruppe im Plan","Alle Muskelgruppen","Brust","Rücken","Schultern","Arme","Bauch & Rumpf","Beine","Gesäß & Hüfte","Nacken"],
  en:["Calisthenics","Difficulty","All difficulty levels","Beginner","Intermediate","Advanced","Hard","Very hard","Muscle group in plan","All muscle groups","Chest","Back","Shoulders","Arms","Abs & core","Legs","Glutes & hips","Neck"],
  tr:["Kalistenik","Zorluk","Tüm zorluk seviyeleri","Başlangıç","Orta","İleri","Zor","Çok zor","Plandaki kas grubu","Tüm kas grupları","Göğüs","Sırt","Omuzlar","Kollar","Karın ve gövde","Bacaklar","Kalça","Boyun"],
  ar:["تمارين وزن الجسم","الصعوبة","كل مستويات الصعوبة","مبتدئ","متوسط","متقدم","صعب","صعب جدًا","المجموعة العضلية في الخطة","كل المجموعات العضلية","الصدر","الظهر","الكتفان","الذراعان","البطن والجذع","الساقان","الأرداف والوركان","الرقبة"],
  fr:["Callisthénie","Difficulté","Tous les niveaux","Débutant","Intermédiaire","Avancé","Difficile","Très difficile","Groupe musculaire du programme","Tous les groupes musculaires","Pectoraux","Dos","Épaules","Bras","Abdos et gainage","Jambes","Fessiers et hanches","Cou"],
  es:["Calistenia","Dificultad","Todos los niveles","Principiante","Intermedio","Avanzado","Difícil","Muy difícil","Grupo muscular del plan","Todos los grupos musculares","Pecho","Espalda","Hombros","Brazos","Abdomen y tronco","Piernas","Glúteos y caderas","Cuello"],
  it:["Calisthenics","Difficoltà","Tutti i livelli","Principiante","Intermedio","Avanzato","Difficile","Molto difficile","Gruppo muscolare nel piano","Tutti i gruppi muscolari","Petto","Schiena","Spalle","Braccia","Addome e tronco","Gambe","Glutei e anche","Collo"],
  pl:["Kalistenika","Trudność","Wszystkie poziomy","Początkujący","Średniozaawansowany","Zaawansowany","Trudny","Bardzo trudny","Grupa mięśni w planie","Wszystkie grupy mięśni","Klatka piersiowa","Plecy","Barki","Ramiona","Brzuch i tułów","Nogi","Pośladki i biodra","Szyja"],
  uk:["Калістеніка","Складність","Усі рівні складності","Початковий","Середній","Просунутий","Складний","Дуже складний","Група м’язів у плані","Усі групи м’язів","Груди","Спина","Плечі","Руки","Прес і корпус","Ноги","Сідниці та стегна","Шия"],
  ru:["Калистеника","Сложность","Все уровни сложности","Начальный","Средний","Продвинутый","Сложный","Очень сложный","Группа мышц в плане","Все группы мышц","Грудь","Спина","Плечи","Руки","Пресс и корпус","Ноги","Ягодицы и бёдра","Шея"],
} as const satisfies Record<HomeLanguage,VarietyCopy>;
