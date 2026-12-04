import type { HomeLanguage } from "./home-locale";
import type { GOALS } from "./goals";

export const ONBOARDING_COPY = {
  "de": {
    "step": "Schritt {step} von {total}",
    "goalTitle": "Was strebst du an?",
    "goalIntro": "Wähle dein Hauptziel. So können wir passende Missionen für dich auswählen.",
    "mainGoal": "Hauptziel",
    "secondary": "Zusätzliche Ziele (optional)",
    "next": "Weiter",
    "currentTitle": "Dein aktueller Stand",
    "privacy": "Deine Angaben sind freiwillig und standardmäßig privat. Mit mehr Angaben passen die Missionen besser zu dir.",
    "age": "Alter",
    "height": "Größe (cm)",
    "weight": "Gewicht (kg)",
    "targetWeight": "Wunschgewicht (kg)",
    "sex": "Geschlecht (für die Kalorienschätzung)",
    "unspecified": "Keine Angabe",
    "male": "Männlich",
    "female": "Weiblich",
    "diverse": "Divers",
    "experience": "Trainingserfahrung",
    "beginner": "Anfänger",
    "advanced": "Fortgeschritten",
    "pro": "Profi",
    "weeklyDays": "Trainingstage pro Woche: {days}",
    "minutes": "Zeit pro Training (Minuten)",
    "location": "Trainingsort",
    "gym": "Fitnessstudio",
    "home": "Zuhause",
    "outdoor": "Draußen",
    "constraints": "Körperliche Einschränkungen (optional)",
    "back": "Zurück",
    "nutritionTitle": "Deine Ernährung",
    "diet": "Ernährungsweise",
    "allFoods": "Keine Einschränkung",
    "vegetarian": "Vegetarisch",
    "vegan": "Vegan",
    "pescatarian": "Pescetarisch",
    "lowCarb": "Low Carb",
    "allergies": "Allergien oder Unverträglichkeiten (optional)",
    "estimate": "Vorsichtige Schätzung",
    "estimateValues": "Geschätzter Tagesbedarf: {tdee} kcal. Als Richtwerte: {calories} kcal und {protein} g Protein. Das ist keine ärztliche Empfehlung.",
    "estimateMissing": "Trage in Schritt 2 Alter, Größe und Gewicht ein, um eine Schätzung zu sehen.",
    "override": "Du kennst deine Ziele schon? Trag sie hier ein. Sonst gilt die Schätzung.",
    "calories": "Kalorienziel",
    "protein": "Protein (g)",
    "saving": "Plan wird erstellt …",
    "createPlan": "Plan erstellen",
    "planTitle": "Dein Missionsplan",
    "planIntro": "Das sind deine ersten Missionen für heute. Jeden Tag kommen neue hinzu, passend zu deinem Ziel.",
    "start": "Los geht’s",
    "range": "{field}: Gib einen Wert zwischen {min} und {max} ein.",
    "saveError": "Dein Profil konnte nicht gespeichert werden. Versuche es erneut.",
    "profileError": "Dein Profil konnte nicht geladen werden. Versuche es erneut.",
    "missionError": "Deine Missionen konnten nicht geladen werden. Versuche es erneut.",
    "loading": "Wird geladen …",
    "xp": "XP"
  },
  "en": {
    "step": "Step {step} of {total}",
    "goalTitle": "What are you aiming for?",
    "goalIntro": "Choose your main goal so we can suggest missions that suit you.",
    "mainGoal": "Main goal",
    "secondary": "Additional goals (optional)",
    "next": "Next",
    "currentTitle": "Your starting point",
    "privacy": "Your details are optional and private by default. Share more to get better-matched missions.",
    "age": "Age",
    "height": "Height (cm)",
    "weight": "Weight (kg)",
    "targetWeight": "Target weight (kg)",
    "sex": "Sex (for the calorie estimate)",
    "unspecified": "Prefer not to say",
    "male": "Male",
    "female": "Female",
    "diverse": "Other",
    "experience": "Training experience",
    "beginner": "Beginner",
    "advanced": "Advanced",
    "pro": "Expert",
    "weeklyDays": "Training days per week: {days}",
    "minutes": "Time per workout (minutes)",
    "location": "Training location",
    "gym": "Gym",
    "home": "At home",
    "outdoor": "Outdoors",
    "constraints": "Physical limitations (optional)",
    "back": "Back",
    "nutritionTitle": "Your nutrition",
    "diet": "Eating style",
    "allFoods": "No restrictions",
    "vegetarian": "Vegetarian",
    "vegan": "Vegan",
    "pescatarian": "Pescatarian",
    "lowCarb": "Low carb",
    "allergies": "Allergies or intolerances (optional)",
    "estimate": "Rough estimate",
    "estimateValues": "Estimated daily energy needs: {tdee} kcal. Suggested targets: {calories} kcal and {protein} g protein. This is not medical advice.",
    "estimateMissing": "Enter your age, height and weight in step 2 to see an estimate.",
    "override": "Know your targets already? Enter them here. Otherwise we’ll use the estimate.",
    "calories": "Calorie target",
    "protein": "Protein (g)",
    "saving": "Creating your plan…",
    "createPlan": "Create your plan",
    "planTitle": "Your mission plan",
    "planIntro": "Here are your first missions for today. New missions arrive each day based on your goal.",
    "start": "Let’s go",
    "range": "{field}: enter a value from {min} to {max}.",
    "saveError": "We couldn’t save your profile. Try again.",
    "profileError": "We couldn’t load your profile. Try again.",
    "missionError": "We couldn’t load your missions. Try again.",
    "loading": "Loading…",
    "xp": "XP"
  },
  "tr": {
    "step": "Adım {step} / {total}",
    "goalTitle": "Hedefin ne?",
    "goalIntro": "Sana uygun görevler önerebilmemiz için ana hedefini seç.",
    "mainGoal": "Ana hedef",
    "secondary": "Ek hedefler (isteğe bağlı)",
    "next": "İleri",
    "currentTitle": "Başlangıç noktan",
    "privacy": "Bilgilerini paylaşmak isteğe bağlıdır. Bilgiler varsayılan olarak gizlidir. Daha fazla bilgi, daha uygun görevler demektir.",
    "age": "Yaş",
    "height": "Boy (cm)",
    "weight": "Kilo (kg)",
    "targetWeight": "Hedef kilo (kg)",
    "sex": "Cinsiyet (kalori tahmini için)",
    "unspecified": "Belirtmek istemiyorum",
    "male": "Erkek",
    "female": "Kadın",
    "diverse": "Diğer",
    "experience": "Antrenman deneyimi",
    "beginner": "Başlangıç",
    "advanced": "İleri",
    "pro": "Uzman",
    "weeklyDays": "Haftalık antrenman günü: {days}",
    "minutes": "Antrenman süresi (dakika)",
    "location": "Antrenman yeri",
    "gym": "Spor salonu",
    "home": "Evde",
    "outdoor": "Açık havada",
    "constraints": "Fiziksel kısıtlamalar (isteğe bağlı)",
    "back": "Geri",
    "nutritionTitle": "Beslenmen",
    "diet": "Beslenme şekli",
    "allFoods": "Kısıtlama yok",
    "vegetarian": "Vejetaryen",
    "vegan": "Vegan",
    "pescatarian": "Pesketaryen",
    "lowCarb": "Düşük karbonhidrat",
    "allergies": "Alerji veya intoleranslar (isteğe bağlı)",
    "estimate": "Yaklaşık tahmin",
    "estimateValues": "Tahmini günlük enerji ihtiyacı: {tdee} kcal. Önerilen hedefler: {calories} kcal ve {protein} g protein. Bu, tıbbi tavsiye değildir.",
    "estimateMissing": "Tahmini görmek için 2. adımda yaşını, boyunu ve kilonu gir.",
    "override": "Hedeflerini biliyorsan buraya gir. Aksi halde tahmini kullanacağız.",
    "calories": "Kalori hedefi",
    "protein": "Protein (g)",
    "saving": "Plan hazırlanıyor…",
    "createPlan": "Planı oluştur",
    "planTitle": "Görev planın",
    "planIntro": "Bugünkü ilk görevlerin burada. Her gün hedefine uygun yeni görevler eklenecek.",
    "start": "Başlayalım",
    "range": "{field}: {min} ile {max} arasında bir değer gir.",
    "saveError": "Profil kaydedilemedi. Tekrar dene.",
    "profileError": "Profil yüklenemedi. Tekrar dene.",
    "missionError": "Görevlerin yüklenemedi. Tekrar dene.",
    "loading": "Yükleniyor…",
    "xp": "XP"
  },
  "ar": {
    "step": "الخطوة {step} من {total}",
    "goalTitle": "ما هدفك؟",
    "goalIntro": "اختر هدفك الأساسي لنقترح عليك مهامّ تناسبك.",
    "mainGoal": "الهدف الأساسي",
    "secondary": "أهداف إضافية (اختياري)",
    "next": "التالي",
    "currentTitle": "نقطة البداية",
    "privacy": "معلوماتك اختيارية وخاصة افتراضيًا. كلما زادت المعلومات، أصبحت المهام أكثر ملاءمة لك.",
    "age": "العمر",
    "height": "الطول (سم)",
    "weight": "الوزن (كغ)",
    "targetWeight": "الوزن المستهدف (كغ)",
    "sex": "الجنس (لتقدير السعرات)",
    "unspecified": "أفضل عدم الإجابة",
    "male": "ذكر",
    "female": "أنثى",
    "diverse": "آخر",
    "experience": "الخبرة في التدريب",
    "beginner": "مبتدئ",
    "advanced": "متقدم",
    "pro": "خبير",
    "weeklyDays": "أيام التدريب أسبوعيًا: {days}",
    "minutes": "مدة التمرين (دقائق)",
    "location": "مكان التدريب",
    "gym": "صالة رياضية",
    "home": "في المنزل",
    "outdoor": "في الهواء الطلق",
    "constraints": "قيود بدنية (اختياري)",
    "back": "رجوع",
    "nutritionTitle": "تغذيتك",
    "diet": "نمط التغذية",
    "allFoods": "بلا قيود",
    "vegetarian": "نباتي",
    "vegan": "نباتي صرف",
    "pescatarian": "نباتي مع الأسماك",
    "lowCarb": "منخفض الكربوهيدرات",
    "allergies": "الحساسية أو عدم التحمّل (اختياري)",
    "estimate": "تقدير تقريبي",
    "estimateValues": "الاحتياج اليومي التقديري: {tdee} سعرة حرارية. الأهداف المقترحة: {calories} سعرة حرارية و{protein} غ بروتين. هذه ليست نصيحة طبية.",
    "estimateMissing": "أدخل عمرك وطولك ووزنك في الخطوة ٢ لعرض التقدير.",
    "override": "إذا كنت تعرف أهدافك، فأدخلها هنا. وإلا سنستخدم التقدير.",
    "calories": "السعرات المستهدفة",
    "protein": "البروتين (غ)",
    "saving": "جارٍ إنشاء الخطة…",
    "createPlan": "أنشئ خطتك",
    "planTitle": "خطة مهامّك",
    "planIntro": "هذه أول مهامّك اليوم. ستضاف مهامّ جديدة يوميًا بحسب هدفك.",
    "start": "لنبدأ",
    "range": "{field}: أدخل قيمة بين {min} و{max}.",
    "saveError": "تعذّر حفظ ملفك الشخصي. حاول مجددًا.",
    "profileError": "تعذّر تحميل ملفك الشخصي. حاول مجددًا.",
    "missionError": "تعذّر تحميل مهامّك. حاول مجددًا.",
    "loading": "جارٍ التحميل…",
    "xp": "نقطة خبرة"
  },
  "fr": {
    "step": "Étape {step} sur {total}",
    "goalTitle": "Quel est ton objectif ?",
    "goalIntro": "Choisis ton objectif principal pour recevoir des missions adaptées.",
    "mainGoal": "Objectif principal",
    "secondary": "Objectifs supplémentaires (facultatif)",
    "next": "Suivant",
    "currentTitle": "Ton point de départ",
    "privacy": "Tes informations sont facultatives et privées par défaut. Plus tu en indiques, mieux tes missions pourront s’adapter.",
    "age": "Âge",
    "height": "Taille (cm)",
    "weight": "Poids (kg)",
    "targetWeight": "Poids cible (kg)",
    "sex": "Sexe (pour estimer les calories)",
    "unspecified": "Je préfère ne pas répondre",
    "male": "Masculin",
    "female": "Féminin",
    "diverse": "Autre",
    "experience": "Expérience sportive",
    "beginner": "Débutant",
    "advanced": "Avancé",
    "pro": "Expert",
    "weeklyDays": "Jours d’entraînement par semaine : {days}",
    "minutes": "Durée par séance (minutes)",
    "location": "Lieu d’entraînement",
    "gym": "Salle de sport",
    "home": "À la maison",
    "outdoor": "En extérieur",
    "constraints": "Limitations physiques (facultatif)",
    "back": "Retour",
    "nutritionTitle": "Ton alimentation",
    "diet": "Mode d’alimentation",
    "allFoods": "Sans restriction",
    "vegetarian": "Végétarien",
    "vegan": "Végétalien",
    "pescatarian": "Pescétarien",
    "lowCarb": "Pauvre en glucides",
    "allergies": "Allergies ou intolérances (facultatif)",
    "estimate": "Estimation indicative",
    "estimateValues": "Besoin quotidien estimé : {tdee} kcal. Objectifs indicatifs : {calories} kcal et {protein} g de protéines. Ce n’est pas un avis médical.",
    "estimateMissing": "Renseigne ton âge, ta taille et ton poids à l’étape 2 pour voir une estimation.",
    "override": "Tu connais déjà tes objectifs ? Indique-les ici. Sinon, l’estimation sera utilisée.",
    "calories": "Objectif calorique",
    "protein": "Protéines (g)",
    "saving": "Création de ton plan…",
    "createPlan": "Créer ton plan",
    "planTitle": "Ton plan de missions",
    "planIntro": "Voici tes premières missions du jour. De nouvelles missions adaptées à ton objectif arrivent chaque jour.",
    "start": "C’est parti",
    "range": "{field} : saisis une valeur entre {min} et {max}.",
    "saveError": "Impossible d’enregistrer ton profil. Réessaie.",
    "profileError": "Impossible de charger ton profil. Réessaie.",
    "missionError": "Impossible de charger tes missions. Réessaie.",
    "loading": "Chargement…",
    "xp": "XP"
  },
  "es": {
    "step": "Paso {step} de {total}",
    "goalTitle": "¿Cuál es tu meta?",
    "goalIntro": "Elige tu objetivo principal para que podamos sugerirte misiones adecuadas.",
    "mainGoal": "Objetivo principal",
    "secondary": "Objetivos adicionales (opcional)",
    "next": "Siguiente",
    "currentTitle": "Tu punto de partida",
    "privacy": "Tus datos son opcionales y privados por defecto. Cuanta más información compartas, mejor se adaptarán las misiones.",
    "age": "Edad",
    "height": "Altura (cm)",
    "weight": "Peso (kg)",
    "targetWeight": "Peso objetivo (kg)",
    "sex": "Sexo (para estimar las calorías)",
    "unspecified": "Prefiero no responder",
    "male": "Masculino",
    "female": "Femenino",
    "diverse": "Otro",
    "experience": "Experiencia de entrenamiento",
    "beginner": "Principiante",
    "advanced": "Avanzado",
    "pro": "Experto",
    "weeklyDays": "Días de entrenamiento por semana: {days}",
    "minutes": "Tiempo por sesión (minutos)",
    "location": "Lugar de entrenamiento",
    "gym": "Gimnasio",
    "home": "En casa",
    "outdoor": "Al aire libre",
    "constraints": "Limitaciones físicas (opcional)",
    "back": "Atrás",
    "nutritionTitle": "Tu alimentación",
    "diet": "Tipo de alimentación",
    "allFoods": "Sin restricciones",
    "vegetarian": "Vegetariana",
    "vegan": "Vegana",
    "pescatarian": "Pescetariana",
    "lowCarb": "Baja en carbohidratos",
    "allergies": "Alergias o intolerancias (opcional)",
    "estimate": "Estimación orientativa",
    "estimateValues": "Necesidades diarias estimadas: {tdee} kcal. Objetivos orientativos: {calories} kcal y {protein} g de proteína. Esto no es un consejo médico.",
    "estimateMissing": "Introduce tu edad, altura y peso en el paso 2 para ver una estimación.",
    "override": "¿Ya conoces tus objetivos? Introdúcelos aquí. Si no, usaremos la estimación.",
    "calories": "Objetivo de calorías",
    "protein": "Proteína (g)",
    "saving": "Creando tu plan…",
    "createPlan": "Crear tu plan",
    "planTitle": "Tu plan de misiones",
    "planIntro": "Estas son tus primeras misiones de hoy. Cada día aparecerán otras nuevas según tu objetivo.",
    "start": "Empecemos",
    "range": "{field}: introduce un valor entre {min} y {max}.",
    "saveError": "No hemos podido guardar tu perfil. Inténtalo otra vez.",
    "profileError": "No hemos podido cargar tu perfil. Inténtalo otra vez.",
    "missionError": "No hemos podido cargar tus misiones. Inténtalo otra vez.",
    "loading": "Cargando…",
    "xp": "XP"
  },
  "it": {
    "step": "Passo {step} di {total}",
    "goalTitle": "Qual è il tuo obiettivo?",
    "goalIntro": "Scegli il tuo obiettivo principale per ricevere missioni adatte a te.",
    "mainGoal": "Obiettivo principale",
    "secondary": "Obiettivi aggiuntivi (facoltativo)",
    "next": "Avanti",
    "currentTitle": "Il tuo punto di partenza",
    "privacy": "I dati sono facoltativi e privati per impostazione predefinita. Con più informazioni, le missioni saranno più adatte a te.",
    "age": "Età",
    "height": "Altezza (cm)",
    "weight": "Peso (kg)",
    "targetWeight": "Peso-obiettivo (kg)",
    "sex": "Sesso (per la stima delle calorie)",
    "unspecified": "Preferisco non rispondere",
    "male": "Maschile",
    "female": "Femminile",
    "diverse": "Altro",
    "experience": "Esperienza di allenamento",
    "beginner": "Principiante",
    "advanced": "Avanzato",
    "pro": "Esperto",
    "weeklyDays": "Giorni di allenamento a settimana: {days}",
    "minutes": "Durata per allenamento (minuti)",
    "location": "Luogo di allenamento",
    "gym": "Palestra",
    "home": "A casa",
    "outdoor": "All’aperto",
    "constraints": "Limitazioni fisiche (facoltativo)",
    "back": "Indietro",
    "nutritionTitle": "La tua alimentazione",
    "diet": "Stile alimentare",
    "allFoods": "Nessuna restrizione",
    "vegetarian": "Vegetariano",
    "vegan": "Vegano",
    "pescatarian": "Pescetariano",
    "lowCarb": "A basso contenuto di carboidrati",
    "allergies": "Allergie o intolleranze (facoltativo)",
    "estimate": "Stima indicativa",
    "estimateValues": "Fabbisogno giornaliero stimato: {tdee} kcal. Obiettivi indicativi: {calories} kcal e {protein} g di proteine. Non è un consiglio medico.",
    "estimateMissing": "Inserisci età, altezza e peso al passo 2 per vedere una stima.",
    "override": "Conosci già i tuoi obiettivi? Inseriscili qui. Altrimenti useremo la stima.",
    "calories": "Obiettivo calorico",
    "protein": "Proteine (g)",
    "saving": "Creazione del piano…",
    "createPlan": "Crea il tuo piano",
    "planTitle": "Il tuo piano delle missioni",
    "planIntro": "Ecco le tue prime missioni di oggi. Ogni giorno ne arriveranno di nuove in linea con il tuo obiettivo.",
    "start": "Cominciamo",
    "range": "{field}: inserisci un valore compreso tra {min} e {max}.",
    "saveError": "Non è stato possibile salvare il profilo. Riprova.",
    "profileError": "Non è stato possibile caricare il profilo. Riprova.",
    "missionError": "Non è stato possibile caricare le missioni. Riprova.",
    "loading": "Caricamento…",
    "xp": "XP"
  },
  "pl": {
    "step": "Krok {step} z {total}",
    "goalTitle": "Jaki masz cel?",
    "goalIntro": "Wybierz główny cel, aby otrzymać odpowiednie misje.",
    "mainGoal": "Główny cel",
    "secondary": "Dodatkowe cele (opcjonalnie)",
    "next": "Dalej",
    "currentTitle": "Twój punkt wyjścia",
    "privacy": "Podanie danych jest dobrowolne. Dane są domyślnie prywatne. Im więcej podasz, tym lepiej dopasujemy misje.",
    "age": "Wiek",
    "height": "Wzrost (cm)",
    "weight": "Waga (kg)",
    "targetWeight": "Waga docelowa (kg)",
    "sex": "Płeć (do szacowania kalorii)",
    "unspecified": "Wolę nie odpowiadać",
    "male": "Mężczyzna",
    "female": "Kobieta",
    "diverse": "Inna",
    "experience": "Doświadczenie treningowe",
    "beginner": "Początkujący",
    "advanced": "Zaawansowany",
    "pro": "Ekspert",
    "weeklyDays": "Dni treningowe w tygodniu: {days}",
    "minutes": "Czas treningu (minuty)",
    "location": "Miejsce treningu",
    "gym": "Siłownia",
    "home": "W domu",
    "outdoor": "Na zewnątrz",
    "constraints": "Ograniczenia fizyczne (opcjonalnie)",
    "back": "Wstecz",
    "nutritionTitle": "Twoje odżywianie",
    "diet": "Sposób odżywiania",
    "allFoods": "Bez ograniczeń",
    "vegetarian": "Wegetariański",
    "vegan": "Wegański",
    "pescatarian": "Peskatariański",
    "lowCarb": "Niskowęglowodanowy",
    "allergies": "Alergie lub nietolerancje (opcjonalnie)",
    "estimate": "Przybliżone oszacowanie",
    "estimateValues": "Szacowane dzienne zapotrzebowanie: {tdee} kcal. Orientacyjne cele: {calories} kcal i {protein} g białka. To nie jest porada medyczna.",
    "estimateMissing": "Podaj wiek, wzrost i wagę w kroku 2, aby zobaczyć oszacowanie.",
    "override": "Znasz już swoje cele? Wpisz je tutaj. W przeciwnym razie użyjemy oszacowania.",
    "calories": "Cel kaloryczny",
    "protein": "Białko (g)",
    "saving": "Tworzenie planu…",
    "createPlan": "Utwórz plan",
    "planTitle": "Twój plan misji",
    "planIntro": "Oto twoje pierwsze misje na dziś. Każdego dnia dojdą nowe, zgodne z twoim celem.",
    "start": "Zaczynajmy",
    "range": "{field}: wpisz wartość od {min} do {max}.",
    "saveError": "Nie udało się zapisać profilu. Spróbuj ponownie.",
    "profileError": "Nie udało się wczytać profilu. Spróbuj ponownie.",
    "missionError": "Nie udało się wczytać misji. Spróbuj ponownie.",
    "loading": "Wczytywanie…",
    "xp": "XP"
  },
  "uk": {
    "step": "Крок {step} із {total}",
    "goalTitle": "Яка твоя мета?",
    "goalIntro": "Вибери головну мету, щоб ми могли запропонувати відповідні місії.",
    "mainGoal": "Головна мета",
    "secondary": "Додаткові цілі (необов’язково)",
    "next": "Далі",
    "currentTitle": "Твоя стартова точка",
    "privacy": "Дані необов’язкові й за замовчуванням приватні. Що більше інформації ти надаси, то краще ми доберемо місії.",
    "age": "Вік",
    "height": "Зріст (см)",
    "weight": "Вага (кг)",
    "targetWeight": "Цільова вага (кг)",
    "sex": "Стать (для оцінки калорій)",
    "unspecified": "Не хочу відповідати",
    "male": "Чоловіча",
    "female": "Жіноча",
    "diverse": "Інша",
    "experience": "Досвід тренувань",
    "beginner": "Початковий",
    "advanced": "Просунутий",
    "pro": "Експертний",
    "weeklyDays": "Дні тренувань на тиждень: {days}",
    "minutes": "Тривалість тренування (хвилини)",
    "location": "Місце тренувань",
    "gym": "Тренажерна зала",
    "home": "Вдома",
    "outdoor": "На свіжому повітрі",
    "constraints": "Фізичні обмеження (необов’язково)",
    "back": "Назад",
    "nutritionTitle": "Твоє харчування",
    "diet": "Тип харчування",
    "allFoods": "Без обмежень",
    "vegetarian": "Вегетаріанське",
    "vegan": "Веганське",
    "pescatarian": "Пескетаріанське",
    "lowCarb": "Низьковуглеводне",
    "allergies": "Алергії або непереносимість (необов’язково)",
    "estimate": "Приблизна оцінка",
    "estimateValues": "Орієнтовна добова потреба: {tdee} ккал. Орієнтовні цілі: {calories} ккал і {protein} г білка. Це не медична порада.",
    "estimateMissing": "Укажи вік, зріст і вагу на кроці 2, щоб побачити оцінку.",
    "override": "Уже знаєш свої цілі? Укажи їх тут. Інакше використаємо оцінку.",
    "calories": "Ціль за калоріями",
    "protein": "Білок (г)",
    "saving": "Створюємо твій план…",
    "createPlan": "Створи свій план",
    "planTitle": "Твій план місій",
    "planIntro": "Ось твої перші місії на сьогодні. Щодня з’являтимуться нові, відповідно до твоєї мети.",
    "start": "Почнімо",
    "range": "{field}: введи значення від {min} до {max}.",
    "saveError": "Не вдалося зберегти профіль. Спробуй знову.",
    "profileError": "Не вдалося завантажити профіль. Спробуй знову.",
    "missionError": "Не вдалося завантажити місії. Спробуй знову.",
    "loading": "Завантаження…",
    "xp": "XP"
  },
  "ru": {
    "step": "Шаг {step} из {total}",
    "goalTitle": "Какова твоя цель?",
    "goalIntro": "Выбери главную цель, чтобы мы могли предложить подходящие миссии.",
    "mainGoal": "Главная цель",
    "secondary": "Дополнительные цели (необязательно)",
    "next": "Далее",
    "currentTitle": "Твоя исходная точка",
    "privacy": "Сведения необязательны и по умолчанию приватны. Чем больше ты укажешь, тем лучше подойдут миссии.",
    "age": "Возраст",
    "height": "Рост (см)",
    "weight": "Вес (кг)",
    "targetWeight": "Целевой вес (кг)",
    "sex": "Пол (для оценки калорий)",
    "unspecified": "Не хочу отвечать",
    "male": "Мужской",
    "female": "Женский",
    "diverse": "Другой",
    "experience": "Опыт тренировок",
    "beginner": "Начальный",
    "advanced": "Продвинутый",
    "pro": "Экспертный",
    "weeklyDays": "Тренировочных дней в неделю: {days}",
    "minutes": "Длительность тренировки (минуты)",
    "location": "Место тренировок",
    "gym": "Спортзал",
    "home": "Дома",
    "outdoor": "На свежем воздухе",
    "constraints": "Физические ограничения (необязательно)",
    "back": "Назад",
    "nutritionTitle": "Твоё питание",
    "diet": "Тип питания",
    "allFoods": "Без ограничений",
    "vegetarian": "Вегетарианское",
    "vegan": "Веганское",
    "pescatarian": "Пескетарианское",
    "lowCarb": "Низкоуглеводное",
    "allergies": "Аллергии или непереносимость (необязательно)",
    "estimate": "Приблизительная оценка",
    "estimateValues": "Примерная суточная потребность: {tdee} ккал. Ориентиры: {calories} ккал и {protein} г белка. Это не медицинская рекомендация.",
    "estimateMissing": "Укажи возраст, рост и вес на шаге 2, чтобы увидеть оценку.",
    "override": "Уже знаешь свои цели? Введи их здесь. Иначе мы используем оценку.",
    "calories": "Цель по калориям",
    "protein": "Белок (г)",
    "saving": "Создаём твой план…",
    "createPlan": "Создай план",
    "planTitle": "Твой план миссий",
    "planIntro": "Вот твои первые миссии на сегодня. Каждый день будут появляться новые, подходящие твоей цели.",
    "start": "Начнём",
    "range": "{field}: введи значение от {min} до {max}.",
    "saveError": "Не удалось сохранить профиль. Попробуй ещё раз.",
    "profileError": "Не удалось загрузить профиль. Попробуй ещё раз.",
    "missionError": "Не удалось загрузить миссии. Попробуй ещё раз.",
    "loading": "Загрузка…",
    "xp": "XP"
  }
} satisfies Record<HomeLanguage, Record<"step" | "goalTitle" | "goalIntro" | "mainGoal" | "secondary" | "next" | "currentTitle" | "privacy" | "age" | "height" | "weight" | "targetWeight" | "sex" | "unspecified" | "male" | "female" | "diverse" | "experience" | "beginner" | "advanced" | "pro" | "weeklyDays" | "minutes" | "location" | "gym" | "home" | "outdoor" | "constraints" | "back" | "nutritionTitle" | "diet" | "allFoods" | "vegetarian" | "vegan" | "pescatarian" | "lowCarb" | "allergies" | "estimate" | "estimateValues" | "estimateMissing" | "override" | "calories" | "protein" | "saving" | "createPlan" | "planTitle" | "planIntro" | "start" | "range" | "saveError" | "profileError" | "missionError" | "loading" | "xp",string>>;

export const ONBOARDING_GOAL_COPY = {
  "de": {
    "muskelaufbau": {
      "label": "Muskelaufbau",
      "description": "Mehr Muskelmasse aufbauen"
    },
    "abnehmen": {
      "label": "Abnehmen",
      "description": "Körperfett reduzieren"
    },
    "definieren": {
      "label": "Definieren",
      "description": "Muskeln erhalten, Fett abbauen"
    },
    "gewicht_halten": {
      "label": "Gewicht halten",
      "description": "Dein Gewicht stabil halten"
    },
    "kraft": {
      "label": "Kraft steigern",
      "description": "Stärker werden"
    },
    "ausdauer": {
      "label": "Ausdauer verbessern",
      "description": "Länger durchhalten"
    },
    "allgemein": {
      "label": "Allgemeine Fitness",
      "description": "Fit und gesund bleiben"
    },
    "leistung": {
      "label": "Sportliche Leistung",
      "description": "Besser im Sport werden"
    }
  },
  "en": {
    "muskelaufbau": {
      "label": "Build muscle",
      "description": "Increase your muscle mass"
    },
    "abnehmen": {
      "label": "Lose weight",
      "description": "Reduce body fat"
    },
    "definieren": {
      "label": "Get more defined",
      "description": "Keep muscle while losing fat"
    },
    "gewicht_halten": {
      "label": "Maintain weight",
      "description": "Keep your weight stable"
    },
    "kraft": {
      "label": "Build strength",
      "description": "Get stronger"
    },
    "ausdauer": {
      "label": "Improve endurance",
      "description": "Keep going for longer"
    },
    "allgemein": {
      "label": "General fitness",
      "description": "Stay fit and healthy"
    },
    "leistung": {
      "label": "Sports performance",
      "description": "Improve at your sport"
    }
  },
  "tr": {
    "muskelaufbau": {
      "label": "Kas kazanmak",
      "description": "Kas kütleni artır"
    },
    "abnehmen": {
      "label": "Kilo vermek",
      "description": "Vücut yağını azalt"
    },
    "definieren": {
      "label": "Daha belirgin kaslar",
      "description": "Yağ kaybederken kaslarını koru"
    },
    "gewicht_halten": {
      "label": "Kiloyu korumak",
      "description": "Kilonu sabit tut"
    },
    "kraft": {
      "label": "Güçlenmek",
      "description": "Daha güçlü ol"
    },
    "ausdauer": {
      "label": "Dayanıklılığı artırmak",
      "description": "Daha uzun süre dayan"
    },
    "allgemein": {
      "label": "Genel kondisyon",
      "description": "Formda ve sağlıklı kal"
    },
    "leistung": {
      "label": "Spor performansı",
      "description": "Yaptığın sporda geliş"
    }
  },
  "ar": {
    "muskelaufbau": {
      "label": "بناء العضلات",
      "description": "زد كتلتك العضلية"
    },
    "abnehmen": {
      "label": "خسارة الوزن",
      "description": "خفّض نسبة الدهون في الجسم"
    },
    "definieren": {
      "label": "إبراز العضلات",
      "description": "حافظ على العضلات مع خسارة الدهون"
    },
    "gewicht_halten": {
      "label": "الحفاظ على الوزن",
      "description": "حافظ على استقرار وزنك"
    },
    "kraft": {
      "label": "زيادة القوة",
      "description": "أصبح أقوى"
    },
    "ausdauer": {
      "label": "تحسين التحمّل",
      "description": "تمرّن مدة أطول"
    },
    "allgemein": {
      "label": "اللياقة العامة",
      "description": "حافظ على لياقتك وصحتك"
    },
    "leistung": {
      "label": "الأداء الرياضي",
      "description": "حسّن أداءك في رياضتك"
    }
  },
  "fr": {
    "muskelaufbau": {
      "label": "Développer les muscles",
      "description": "Augmente ta masse musculaire"
    },
    "abnehmen": {
      "label": "Perdre du poids",
      "description": "Réduis ta masse grasse"
    },
    "definieren": {
      "label": "Affiner la silhouette",
      "description": "Préserve tes muscles en perdant du gras"
    },
    "gewicht_halten": {
      "label": "Maintenir ton poids",
      "description": "Garde un poids stable"
    },
    "kraft": {
      "label": "Gagner en force",
      "description": "Deviens plus fort"
    },
    "ausdauer": {
      "label": "Améliorer ton endurance",
      "description": "Tiens plus longtemps"
    },
    "allgemein": {
      "label": "Forme générale",
      "description": "Reste en forme et en bonne santé"
    },
    "leistung": {
      "label": "Performance sportive",
      "description": "Progresse dans ton sport"
    }
  },
  "es": {
    "muskelaufbau": {
      "label": "Ganar músculo",
      "description": "Aumenta tu masa muscular"
    },
    "abnehmen": {
      "label": "Perder peso",
      "description": "Reduce la grasa corporal"
    },
    "definieren": {
      "label": "Definir músculo",
      "description": "Conserva el músculo mientras pierdes grasa"
    },
    "gewicht_halten": {
      "label": "Mantener el peso",
      "description": "Mantén estable tu peso"
    },
    "kraft": {
      "label": "Ganar fuerza",
      "description": "Hazte más fuerte"
    },
    "ausdauer": {
      "label": "Mejorar la resistencia",
      "description": "Resiste durante más tiempo"
    },
    "allgemein": {
      "label": "Forma física general",
      "description": "Mantente en forma y saludable"
    },
    "leistung": {
      "label": "Rendimiento deportivo",
      "description": "Mejora en tu deporte"
    }
  },
  "it": {
    "muskelaufbau": {
      "label": "Aumentare la massa muscolare",
      "description": "Sviluppa più muscoli"
    },
    "abnehmen": {
      "label": "Perdere peso",
      "description": "Riduci il grasso corporeo"
    },
    "definieren": {
      "label": "Definire i muscoli",
      "description": "Mantieni la massa muscolare riducendo il grasso"
    },
    "gewicht_halten": {
      "label": "Mantenere il peso",
      "description": "Mantieni stabile il tuo peso"
    },
    "kraft": {
      "label": "Aumentare la forza",
      "description": "Diventa più forte"
    },
    "ausdauer": {
      "label": "Migliorare la resistenza",
      "description": "Resisti più a lungo"
    },
    "allgemein": {
      "label": "Forma fisica generale",
      "description": "Mantieniti in forma e in salute"
    },
    "leistung": {
      "label": "Prestazioni sportive",
      "description": "Migliora nel tuo sport"
    }
  },
  "pl": {
    "muskelaufbau": {
      "label": "Budowa mięśni",
      "description": "Zwiększ masę mięśniową"
    },
    "abnehmen": {
      "label": "Utrata wagi",
      "description": "Zmniejsz ilość tkanki tłuszczowej"
    },
    "definieren": {
      "label": "Poprawa definicji mięśni",
      "description": "Zachowaj mięśnie i zredukuj tłuszcz"
    },
    "gewicht_halten": {
      "label": "Utrzymanie wagi",
      "description": "Utrzymuj stabilną wagę"
    },
    "kraft": {
      "label": "Wzrost siły",
      "description": "Stań się silniejszy"
    },
    "ausdauer": {
      "label": "Poprawa wytrzymałości",
      "description": "Trenuj dłużej"
    },
    "allgemein": {
      "label": "Ogólna sprawność",
      "description": "Dbaj o formę i zdrowie"
    },
    "leistung": {
      "label": "Wyniki sportowe",
      "description": "Rób postępy w swoim sporcie"
    }
  },
  "uk": {
    "muskelaufbau": {
      "label": "Набрати м’язову масу",
      "description": "Збільш об’єм м’язів"
    },
    "abnehmen": {
      "label": "Схуднути",
      "description": "Зменш кількість жиру в організмі"
    },
    "definieren": {
      "label": "Покращити рельєф",
      "description": "Зберігай м’язи, зменшуючи жир"
    },
    "gewicht_halten": {
      "label": "Підтримати вагу",
      "description": "Зберігай стабільну вагу"
    },
    "kraft": {
      "label": "Стати сильнішим",
      "description": "Підвищуй силу"
    },
    "ausdauer": {
      "label": "Покращити витривалість",
      "description": "Тренуйся довше"
    },
    "allgemein": {
      "label": "Загальна фізична форма",
      "description": "Підтримуй фізичну форму й здоров’я"
    },
    "leistung": {
      "label": "Спортивні результати",
      "description": "Поліпшуй результати у своєму спорті"
    }
  },
  "ru": {
    "muskelaufbau": {
      "label": "Набрать мышечную массу",
      "description": "Увеличь объём мышц"
    },
    "abnehmen": {
      "label": "Снизить вес",
      "description": "Уменьши количество жира в организме"
    },
    "definieren": {
      "label": "Улучшить рельеф",
      "description": "Сохраняй мышцы, уменьшая долю жира"
    },
    "gewicht_halten": {
      "label": "Поддержать вес",
      "description": "Сохраняй стабильный вес"
    },
    "kraft": {
      "label": "Стать сильнее",
      "description": "Увеличивай силу"
    },
    "ausdauer": {
      "label": "Повысить выносливость",
      "description": "Тренируйся дольше"
    },
    "allgemein": {
      "label": "Общая физическая форма",
      "description": "Поддерживай физическую форму и здоровье"
    },
    "leistung": {
      "label": "Спортивные результаты",
      "description": "Улучшай результаты в своём виде спорта"
    }
  }
} satisfies Record<HomeLanguage, Record<(typeof GOALS)[number]["key"], {label:string;description:string}>>;

/** Recognize Arabic and Persian numerals as well as either decimal keyboard separator. */
export function parseOnboardingNumber(input: string): number | null {
  const value = input.trim().replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15)).replace(/[,٫]/g, ".");
  return value === "" ? null : Number(value);
}
