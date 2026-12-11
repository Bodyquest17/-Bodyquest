"use client";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import { arenaExerciseName } from "@/lib/arenaExerciseName.mjs";
import type { HomeLanguage } from "@/lib/home-locale";

type Notes = Readonly<Partial<Record<HomeLanguage,string>> & {de:string}>;
type BaseClip = {src:string;poster:string;name:string;notes:Notes;portrait?:boolean};
type Clip = BaseClip & ({kind:"generated"}|{kind:"recorded";author:string;source:string;license:string;licenseUrl:string}|{kind:"recorded";author:string;source?:never;license?:never;licenseUrl?:never});
const clips: ReadonlyMap<string,Clip> = new Map([
  ["bodyweight-06",{
    kind:"recorded",src:"/arena-media/kniebeuge-eigengewicht-technik-v2.mp4",poster:"/arena-media/kniebeuge-eigengewicht-technik-v2.webp",
    name:"Kniebeuge ohne Gewicht",
    notes:{
      de:"Stell die Füße stabil auf und beuge Hüfte und Knie gemeinsam. Geh nur so tief, wie du sicher bleibst. Drück dich über den ganzen Fuß wieder hoch.",
      en:"Plant your feet and bend your hips and knees together. Go only as low as you can stay steady, then push through your whole foot to stand.",
      tr:"Ayaklarını sağlam bas, kalça ve dizlerini birlikte bük. Dengen korunduğu kadar in ve tüm ayağınla iterek kalk.",
      ar:"ثبّت قدميك واثنِ الوركين والركبتين معاً. انزل ما دمت متوازناً ثم ادفع بكامل القدم لتقف.",
      fr:"Ancre tes pieds au sol et fléchis les hanches et les genoux ensemble. Descends tant que tu restes stable, puis pousse sur tout le pied pour te relever.",
      es:"Apoya bien los pies y flexiona a la vez caderas y rodillas. Baja solo hasta donde mantengas el equilibrio y empuja con todo el pie para subir.",
      it:"Appoggia bene i piedi e piega insieme anche e ginocchia. Scendi finché rimani stabile, poi spingi con tutto il piede per risalire.",
      pl:"Oprzyj stopy stabilnie i ugnij jednocześnie biodra i kolana. Zejdź tylko tak nisko, jak pozwala równowaga, a potem odepchnij się całą stopą.",
      uk:"Стопи тримай на підлозі. Одночасно зігни коліна й тазостегнові суглоби. Опускайся до стійкого положення й відштовхнися всією стопою.",
      ru:"Устойчиво поставь стопы и одновременно согни колени и тазобедренные суставы. Опускайся, пока сохраняешь равновесие, и вставай с опорой на всю стопу.",
    },
    author:"Gustavo Fring",source:"https://www.pexels.com/video/video-of-woman-doing-squats-exersices-4764091/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["gym-01",{
    kind:"recorded",src:"/arena-media/brustpresse-technik-v2.mp4",poster:"/arena-media/brustpresse-technik-v2.webp",
    name:"Brustpresse an der Maschine",
    notes:{
      de:"Stell den Sitz so ein, dass die Griffe etwa auf Brusthöhe liegen. Lehn den Rücken an, drück die Griffe nach vorne und führ sie kontrolliert zurück.",
      en:"Adjust the seat so the handles are around chest height. Keep your back supported, press the handles forward, then guide them back.",
      ru:"Отрегулируй сиденье так, чтобы рукоятки были примерно на уровне груди. Прижми спину к опоре, выжми рукоятки вперёд и плавно верни их.",
    },
    author:"Centers for Disease Control and Prevention (CDC)",
  }],
  ["gym-02",{
    kind:"recorded",src:"/arena-media/bankdruecken-technik-v2.mp4",poster:"/arena-media/bankdruecken-technik-v2.webp",
    name:"Bankdrücken mit Langhantel",
    notes:{
      de:"Sicherheitsablagen passend einstellen. Stange ruhig zur unteren Brust senken und ohne Abfedern wieder nach oben drücken.",
      en:"Set the safety arms to the right height. Lower the bar toward your lower chest, then press up without bouncing.",
      ru:"Настрой высоту страховочных упоров. Плавно опусти гриф к нижней части груди и выжми вверх без отбива.",
    },
    author:"FitnessScape",source:"https://commons.wikimedia.org/wiki/File:Bench_press_-_exercise_demonstration_video.webm",
    license:"CC BY 3.0",licenseUrl:"https://creativecommons.org/licenses/by/3.0/",
  }],
  ["gym-25",{
    kind:"recorded",src:"/arena-media/langhantel-kniebeuge-technik-v1.mp4",poster:"/arena-media/langhantel-kniebeuge-technik-v1.webp",
    name:"Kniebeuge mit Langhantel",
    notes:{
      de:"Stange am oberen Rücken ablegen und die Sicherheitsablagen einstellen. Hüfte und Knie gemeinsam beugen, dann mit festem Stand wieder aufrichten.",
      en:"Rest the bar across your upper back and set the safety arms. Bend your hips and knees together, then stand back up with both feet planted.",
      ru:"Положи гриф на верх спины и выставь страховочные упоры. Одновременно согни колени и тазобедренные суставы, затем встань, не отрывая стоп.",
    },
    author:"FitnessScape",source:"https://commons.wikimedia.org/wiki/File:Squat_-_exercise_demonstration_video.webm",
    license:"CC BY 3.0",licenseUrl:"https://creativecommons.org/licenses/by/3.0/",
  }],
  ["calisthenics-pull-up",{
    kind:"recorded",src:"/arena-media/klimmzug-obergriff-technik-v1.mp4",poster:"/arena-media/klimmzug-obergriff-technik-v1.webp",
    name:"Klimmzug im Obergriff",
    notes:{
      de:"Die Handflächen zeigen von dir weg. Zieh dich ohne Schwung nach oben und lass dich langsam wieder ab.",
      en:"Grip with your palms facing away. Pull yourself up without swinging, then lower slowly.",
      ru:"Держись за перекладину ладонями от себя. Подтянись без раскачки, затем плавно опустись.",
    },
    author:"FitnessScape",source:"https://commons.wikimedia.org/wiki/File:Pull-ups_-_exercise_demonstration_video.webm",
    license:"CC BY 3.0",licenseUrl:"https://creativecommons.org/licenses/by/3.0/",
  }],
  ["gym-03",{
    kind:"recorded",src:"/arena-media/schraegbank-kurzhantel-technik-v1.mp4",poster:"/arena-media/schraegbank-kurzhantel-technik-v1.webp",
    name:"Schrägbankdrücken mit Kurzhanteln",
    notes:{de:"Stell die Bank auf eine leichte Schräge. Senk die Kurzhanteln kontrolliert neben die obere Brust und drück sie wieder nach oben.",en:"Set the bench to a slight incline. Lower the dumbbells beside your upper chest and press back up under control."},
    author:"Timothy B. Gantner (Gantner626)",source:"https://commons.wikimedia.org/wiki/File:Video_showing_how_to_perform_the_dumbbell_bench_press_and_the_dumbbell_incline_bench_press.webm",
    license:"CC BY-SA 4.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/4.0/",
  }],
  ["gym-12",{
    kind:"recorded",src:"/arena-media/schulterdruecken-kurzhantel-technik-v1.mp4",poster:"/arena-media/schulterdruecken-kurzhantel-technik-v1.webp",
    name:"Schulterdrücken mit Kurzhanteln",
    notes:{de:"Setz dich stabil hin und halte die Kurzhanteln neben den Schultern. Drück beide Hanteln gleichmäßig nach oben und senke sie kontrolliert zurück.",en:"Sit steady with the dumbbells beside your shoulders. Press both evenly overhead, then lower under control."},
    author:"Pavel Danilyuk",source:"https://www.pexels.com/video/a-man-doing-dumbbell-shoulder-press-4367541/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["bodyweight-03",{
    kind:"recorded",src:"/arena-media/liegestuetze-boden-technik-v1.mp4",poster:"/arena-media/liegestuetze-boden-technik-v1.webp",
    name:"Liegestütze",
    notes:{de:"Halte den Körper möglichst in einer Linie. Senk die Brust kontrolliert Richtung Boden und drück dich wieder nach oben.",en:"Keep your body in a straight line. Lower your chest toward the floor under control, then press back up."},
    author:"Ketut Subiyanto",source:"https://www.pexels.com/video/man-doing-a-push-up-at-the-gym-4742661/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["calisthenics-plank-walkup",{
    kind:"recorded",src:"/arena-media/unterarmstuetz-wechsel-technik-v1.mp4",poster:"/arena-media/unterarmstuetz-wechsel-technik-v1.webp",
    name:"Unterarmstütz zum hohen Stütz im Wechsel",
    notes:{de:"Setz aus dem Unterarmstütz erst eine Hand, dann die andere unter die Schultern. Leg die Unterarme nacheinander wieder ab und halte die Hüfte möglichst ruhig.",en:"From a forearm plank, place one hand and then the other under your shoulders. Lower to your forearms one at a time, keeping your hips steady."},
    author:"Aliaksei Masiukevich",source:"https://www.pexels.com/video/woman-performing-plank-exercise-in-gym-31035751/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["bodyweight-16",{
    kind:"recorded",src:"/arena-media/unterarmstuetz-technik-v1.mp4",poster:"/arena-media/unterarmstuetz-technik-v1.webp",
    name:"Unterarmstütz",
    notes:{de:"Setz die Ellenbogen unter die Schultern. Halte Beine und Rumpf in einer Linie und atme ruhig weiter.",en:"Set your elbows under your shoulders. Keep your legs and torso in one line and breathe steadily."},
    author:"Pavel Danilyuk",source:"https://www.pexels.com/video/a-woman-planking-at-home-7801972/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["gym-15",{
    kind:"recorded",src:"/arena-media/bizepscurls-kurzhantel-technik-v1.mp4",poster:"/arena-media/bizepscurls-kurzhantel-technik-v1.webp",
    name:"Bizepscurls mit Kurzhanteln",
    notes:{de:"Lass die Oberarme nahe am Körper. Beug die Ellenbogen abwechselnd, ohne Schwung zu holen, und senk die Hanteln langsam.",en:"Keep your upper arms close to your sides. Curl one arm at a time without swinging, then lower slowly."},
    author:"Gustavo Fring",source:"https://www.pexels.com/video/woman-doing-bicep-curls-6286162/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["gym-06",{
    kind:"recorded",src:"/arena-media/latzug-gerade-stange-technik-v1.mp4",poster:"/arena-media/latzug-gerade-stange-technik-v1.webp",
    name:"Latzug",
    notes:{
      de:"Zieh die Stange vor dem Gesicht zur oberen Brust und führ sie kontrolliert zurück. Die Oberschenkel bleiben unter dem Polster.",
      en:"Pull the bar down in front of your face toward your upper chest and guide it back up. Keep your thighs under the pad.",
      tr:"Barı yüzünün önünden üst göğsüne doğru çek ve kontrollü biçimde yukarı bırak. Uyluklarını desteğin altında tut.",
      ar:"اسحب العارضة أمام وجهك نحو أعلى صدرك ثم أعدها ببطء إلى الأعلى. أبقِ فخذيك تحت الوسادة.",
      fr:"Tire la barre devant ton visage vers le haut de la poitrine, puis laisse-la remonter en contrôlant le mouvement. Garde les cuisses sous le coussin.",
      es:"Tira de la barra por delante de la cara hacia la parte alta del pecho y deja que suba de forma controlada. Mantén los muslos bajo la almohadilla.",
      it:"Tira la barra davanti al viso verso la parte alta del petto e falla risalire lentamente. Tieni le cosce sotto l’imbottitura.",
      pl:"Ściągnij drążek przed twarzą do górnej części klatki piersiowej i powoli pozwól mu wrócić. Trzymaj uda pod wałkiem.",
      uk:"Потягни гриф перед обличчям до верхньої частини грудей, потім плавно поверни його вгору. Тримай стегна під валиком.",
      ru:"Потяни гриф перед лицом к верхней части груди и плавно верни его вверх. Удерживай бёдра под валиком.",
    },
    author:"Anil Sharma",source:"https://www.pexels.com/video/young-woman-exercising-on-lat-pulldown-machine-36871349/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["gym-18",{
    kind:"recorded",src:"/arena-media/trizepsdruecken-kabel-technik-v1.mp4",poster:"/arena-media/trizepsdruecken-kabel-technik-v1.webp",
    name:"Trizepsdrücken am Kabel",portrait:true,
    notes:{
      de:"Halt die Ellenbogen nah am Rumpf. Drück den Griff nach unten und lass die Unterarme langsam wieder hochkommen, ohne Schwung zu holen.",
      en:"Keep your elbows close to your torso. Push the handle down, then let your forearms rise slowly without swinging.",
      tr:"Dirseklerini gövdene yakın tut. Tutacağı aşağı it, ardından ön kollarını savurmadan yavaşça geri kaldır.",
      ar:"أبقِ مرفقيك قريبين من جسمك. ادفع المقبض إلى الأسفل ثم أعد ساعديك إلى الأعلى ببطء ودون تأرجح.",
      fr:"Garde les coudes près du corps. Pousse la poignée vers le bas puis laisse les avant-bras remonter lentement, sans élan.",
      es:"Mantén los codos cerca del torso. Empuja el agarre hacia abajo y deja que los antebrazos vuelvan a subir despacio, sin impulso.",
      it:"Tieni i gomiti vicini al busto. Spingi l’impugnatura verso il basso, poi lascia risalire lentamente gli avambracci senza slancio.",
      pl:"Trzymaj łokcie blisko tułowia. Wciśnij uchwyt w dół, a potem powoli unieś przedramiona, bez zamachu.",
      uk:"Тримай лікті біля тулуба. Натисни руків’я вниз і повільно поверни передпліччя вгору без розгойдування.",
      ru:"Держи локти близко к корпусу. Выжми рукоятку вниз и медленно верни предплечья вверх без рывков.",
    },
    author:"Tima Miroshnichenko",source:"https://www.pexels.com/video/a-man-working-out-inside-the-gym-5319433/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["gym-20",{
    kind:"recorded",src:"/arena-media/beinpresse-technik-v1.mp4",poster:"/arena-media/beinpresse-technik-v1.webp",
    name:"Beinpresse",
    notes:{
      de:"Lass Rücken und Gesäß am Polster. Drück mit dem ganzen Fuß, bis die Beine fast gestreckt sind, und lass den Schlitten kontrolliert zurückkommen.",
      en:"Keep your back and hips against the pad. Press with your whole foot until your legs are almost straight, then lower the sled under control.",
      tr:"Sırtını ve kalçanı pedden ayırma. Bacakların neredeyse düzleşene kadar ayağının tamamıyla it ve kızağı kontrollü şekilde geri getir.",
      ar:"أبقِ ظهرك وحوضك ملاصقين للوسادة. ادفع بكامل القدم حتى تكاد الساقان تستقيمان ثم أعد الزلاجة ببطء.",
      fr:"Garde le dos et les fessiers contre le coussin. Pousse avec tout le pied jusqu’à presque tendre les jambes, puis ramène le chariot en contrôlant la descente.",
      es:"Mantén la espalda y los glúteos apoyados. Empuja con todo el pie hasta casi estirar las piernas y deja que el carro vuelva de forma controlada.",
      it:"Tieni schiena e glutei contro l’imbottitura. Spingi con tutto il piede fino a distendere quasi del tutto le gambe, poi lascia tornare il carrello lentamente.",
      pl:"Trzymaj plecy i pośladki przy oparciu. Naciskaj całą stopą, aż nogi będą prawie wyprostowane, po czym opuść sanki w kontrolowany sposób.",
      uk:"Тримай спину й сідниці на опорі. Штовхай усією стопою до майже повного випрямлення ніг, потім плавно поверни платформу.",
      ru:"Держи спину и ягодицы прижатыми к опоре. Толкай всей стопой до почти полного выпрямления ног, затем плавно опусти платформу.",
    },
    author:"Igor Vieira",source:"https://www.pexels.com/video/intense-leg-workout-using-leg-press-machine-32239228/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["cardio-rowing-ergometer",{
    kind:"recorded",src:"/arena-media/ruderergometer-technik-v1.mp4",poster:"/arena-media/ruderergometer-technik-v1.webp",
    name:"Rudern am Ergometer",
    notes:{
      de:"Drück zuerst mit den Beinen und zieh den Griff dann zum unteren Brustkorb. Auf dem Rückweg streck zuerst die Arme, neig dich leicht vor und beug dann die Knie.",
      en:"Drive with your legs first, then pull the handle to your lower ribs. On the way back, extend your arms, lean slightly forward, then bend your knees.",
      tr:"Önce bacaklarınla it, sonra tutacağı göğüs kafesinin altına doğru çek. Dönüşte önce kollarını uzat, hafifçe öne eğil ve sonra dizlerini bük.",
      ar:"ادفع بساقيك أولاً ثم اسحب المقبض باتجاه أسفل القفص الصدري. في العودة مدّ ذراعيك ثم مل قليلاً للأمام وبعدها اثنِ ركبتيك.",
      fr:"Pousse d’abord avec les jambes puis tire la poignée vers le bas des côtes. Au retour, tends les bras, penche-toi légèrement en avant puis plie les genoux.",
      es:"Empuja primero con las piernas y después tira del agarre hacia las costillas bajas. Al volver, extiende los brazos, inclínate algo hacia delante y luego flexiona las rodillas.",
      it:"Spingi prima con le gambe, poi tira l’impugnatura verso le costole basse. Al ritorno, stendi le braccia, inclinati leggermente in avanti e poi piega le ginocchia.",
      pl:"Odepchnij się najpierw nogami, potem przyciągnij uchwyt do dolnych żeber. Wracając, wyprostuj ręce, lekko pochyl się do przodu, a następnie ugnij kolana.",
      uk:"Спочатку відштовхнися ногами, потім потягни руків’я до нижніх ребер. Повертаючись, випрями руки, трохи нахились уперед і лише тоді зігни коліна.",
      ru:"Сначала оттолкнись ногами, затем подтяни рукоятку к нижним рёбрам. На возврате выпрями руки, слегка наклонись вперёд и только затем согни колени.",
    },
    author:"Tima Miroshnichenko",source:"https://www.pexels.com/video/a-woman-using-a-rowing-machine-to-exercise-6388400/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["cardio-controlled-jumping-jack",{
    kind:"recorded",src:"/arena-media/hampelmann-technik-v1.mp4",poster:"/arena-media/hampelmann-technik-v1.webp",
    name:"Hampelmann mit leichter Landung",portrait:true,
    notes:{
      de:"Spring klein nach außen und heb dabei die Arme. Lande weich mit leicht gebeugten Knien und schließ die Füße wieder kontrolliert.",
      en:"Jump your feet a little apart as you raise your arms. Land softly with knees slightly bent, then bring your feet back together under control.",
      tr:"Kollarını kaldırırken ayaklarını küçük bir sıçrayışla aç. Dizlerin hafif bükülü şekilde yumuşak in ve ayaklarını kontrollü bir şekilde birleştir.",
      ar:"اقفز قفزة صغيرة لتباعد قدميك مع رفع ذراعيك. اهبط برفق مع ثني الركبتين قليلاً ثم قرّب قدميك بحركة متحكَّم بها.",
      fr:"Écarte légèrement les pieds en sautant et lève les bras. Atterris en douceur, genoux légèrement fléchis, puis rapproche les pieds en gardant le contrôle.",
      es:"Separa un poco los pies con un salto mientras subes los brazos. Aterriza suave con las rodillas algo flexionadas y vuelve a juntar los pies con control.",
      it:"Con un piccolo salto allarga i piedi e solleva le braccia. Atterra dolcemente con le ginocchia leggermente piegate e riunisci i piedi in modo controllato.",
      pl:"Lekko podskocz, rozstawiając stopy i unosząc ręce. Wyląduj miękko na lekko ugiętych kolanach i spokojnie złącz stopy.",
      uk:"Зроби невеликий стрибок, розставляючи ноги й піднімаючи руки. М’яко приземлись на трохи зігнуті коліна й плавно зведи стопи.",
      ru:"Слегка подпрыгни, разводя стопы и поднимая руки. Мягко приземлись на чуть согнутые колени и снова сведи стопы контролируемым движением.",
    },
    author:"Polina Tankilevitch",source:"https://www.pexels.com/video/a-woman-doing-jumping-jacks-7746545/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["cardio-basic-jump-rope",{
    kind:"recorded",src:"/arena-media/seilspringen-technik-v1.mp4",poster:"/arena-media/seilspringen-technik-v1.webp",
    name:"Seilspringen mit kleinem beidbeinigen Sprung",portrait:true,
    notes:{
      de:"Spring mit beiden Füßen nur so hoch wie nötig. Dreh das Seil aus den Handgelenken und lande weich auf den Fußballen.",
      en:"Lift both feet only as high as needed. Turn the rope with your wrists and land softly on the balls of your feet.",
      tr:"Ayaklarını sadece gerektiği kadar yükselt. İpi bileklerinden çevir ve ayaklarının ön kısmına yumuşakça in.",
      ar:"اقفز بكلتا القدمين بالارتفاع اللازم فقط. حرّك الحبل من الرسغين واهبط برفق على مقدمة القدمين.",
      fr:"Soulève les deux pieds juste assez pour laisser passer la corde. Fais-la tourner avec les poignets et atterris doucement sur l’avant des pieds.",
      es:"Levanta los dos pies solo lo necesario. Gira la cuerda con las muñecas y aterriza suavemente sobre la parte delantera de los pies.",
      it:"Stacca entrambi i piedi da terra solo quanto basta. Fai girare la corda con i polsi e atterra dolcemente sugli avampiedi.",
      pl:"Podskakuj obunóż tylko na tyle wysoko, ile trzeba. Obracaj skakankę nadgarstkami i ląduj miękko na przodach stóp.",
      uk:"Підстрибуй обома ногами лише настільки, щоб пропустити скакалку. Обертай її зап’ястями й м’яко приземляйся на передню частину стоп.",
      ru:"Подпрыгивай обеими ногами только на нужную высоту. Вращай скакалку кистями и мягко приземляйся на переднюю часть стоп.",
    },
    author:"cottonbro studio",source:"https://www.pexels.com/video/woman-doing-jump-rope-exercise-2785538/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["gym-07",{
    kind:"recorded",src:"/arena-media/sitzrudern-kabel-technik-v1.mp4",poster:"/arena-media/sitzrudern-kabel-technik-v1.webp",
    name:"Rudern sitzend am Kabel",
    notes:{
      de:"Sitz aufrecht und zieh den Griff zum unteren Rippenbogen. Streck die Arme danach langsam wieder nach vorn, ohne mit dem Oberkörper zu schaukeln.",
      en:"Sit upright and pull the handle toward your lower ribs. Slowly extend your arms forward again without rocking your torso.",
      tr:"Dik otur ve tutacağı alt kaburgalarına doğru çek. Gövdeni sallamadan kollarını yavaşça ileri uzat.",
      ar:"اجلس مستقيماً واسحب المقبض باتجاه أضلاعك السفلية. مدّ ذراعيك للأمام ببطء مجدداً دون تأرجح الجزء العلوي من جسمك.",
      fr:"Assieds-toi bien droit et tire la poignée vers le bas des côtes. Tends ensuite lentement les bras vers l’avant sans balancer le buste.",
      es:"Siéntate erguido y tira del agarre hacia las costillas bajas. Vuelve a extender los brazos lentamente sin balancear el tronco.",
      it:"Siediti con il busto eretto e tira l’impugnatura verso le costole basse. Poi allunga lentamente le braccia in avanti senza oscillare.",
      pl:"Usiądź prosto i przyciągnij uchwyt do dolnych żeber. Następnie powoli wyprostuj ręce przed sobą, bez kołysania tułowiem.",
      uk:"Сядь рівно й потягни руків’я до нижніх ребер. Потім повільно випрями руки вперед, не розгойдуючи тулуб.",
      ru:"Сядь прямо и подтяни рукоятку к нижним рёбрам. Затем медленно выпрями руки вперёд, не раскачивая корпус.",
    },
    author:"Pavel Danilyuk",source:"https://www.pexels.com/video/a-man-doing-a-seated-cable-row-4367642/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["bodyweight-17",{
    kind:"recorded",src:"/arena-media/seitstuetz-technik-v1.mp4",poster:"/arena-media/seitstuetz-technik-v1.webp",
    name:"Seitstütz",portrait:true,
    notes:{
      de:"Setz den Ellenbogen unter die Schulter, heb die Hüfte und halt den Rumpf ruhig. Atme weiter und wechsle dann die Seite.",
      en:"Place your elbow under your shoulder, lift your hips, and hold your torso steady. Keep breathing, then switch sides.",
      tr:"Dirseğini omzunun altına koy, kalçanı kaldır ve gövdeni sabit tut. Nefes almaya devam et, sonra taraf değiştir.",
      ar:"ضع مرفقك تحت الكتف وارفع الوركين وأبقِ الجذع ثابتاً. واصل التنفس ثم بدّل الجانب.",
      fr:"Place le coude sous l’épaule, soulève les hanches et stabilise le buste. Continue de respirer puis change de côté.",
      es:"Coloca el codo debajo del hombro, eleva la cadera y mantén estable el tronco. Sigue respirando y luego cambia de lado.",
      it:"Posiziona il gomito sotto la spalla, solleva i fianchi e mantieni fermo il busto. Continua a respirare, poi cambia lato.",
      pl:"Ustaw łokieć pod barkiem, unieś biodra i ustabilizuj tułów. Oddychaj spokojnie, a następnie zmień stronę.",
      uk:"Постав лікоть під плечем, підніми таз і тримай тулуб нерухомо. Дихай рівно, потім зміни бік.",
      ru:"Поставь локоть под плечом, подними таз и удерживай корпус неподвижно. Продолжай дышать, затем смени сторону.",
    },
    author:"Klaus Nielsen",source:"https://www.pexels.com/video/woman-doing-side-plank-6297136/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["elliptical",{
    kind:"recorded",src:"/arena-media/crosstrainer-technik-v1.mp4",poster:"/arena-media/crosstrainer-technik-v1.webp",
    name:"Crosstrainer locker",portrait:true,
    notes:{
      de:"Steig sicher auf, halte dich an den Griffen fest und finde einen gleichmäßigen Tritt. Bleib aufrecht und starte mit wenig Widerstand.",
      en:"Step on safely, hold the handles and find a steady stride. Stay upright and start with low resistance.",
      tr:"Alete güvenle çık, tutacakları kavra ve düzenli bir ritim bul. Dik dur ve düşük dirençle başla.",
      ar:"اصعد إلى الجهاز بأمان وامسك المقابض وحافظ على حركة منتظمة. ابقَ مستقيماً وابدأ بمقاومة خفيفة.",
      fr:"Monte prudemment sur l’appareil, tiens les poignées et trouve un rythme régulier. Reste droit et commence avec une faible résistance.",
      es:"Sube con cuidado, sujeta las empuñaduras y busca un ritmo constante. Mantente erguido y empieza con poca resistencia.",
      it:"Sali con attenzione, afferra le maniglie e trova un ritmo regolare. Mantieni il busto eretto e inizia con poca resistenza.",
      pl:"Wejdź bezpiecznie, chwyć uchwyty i znajdź równy rytm. Trzymaj tułów prosto i zacznij od małego oporu.",
      uk:"Обережно стань на тренажер, візьмися за руків’я й знайди рівний ритм. Тримай корпус рівно та почни з малого опору.",
      ru:"Безопасно встань на тренажёр, возьмись за рукоятки и найди ровный ритм. Держи корпус прямо и начни с небольшого сопротивления.",
    },
    author:"Anil Sharma",source:"https://www.pexels.com/video/woman-exercising-on-elliptical-machine-at-gym-30689906/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["cardio-battle-rope-alternating-waves",{
    kind:"recorded",src:"/arena-media/trainingsseil-wellen-technik-v1.mp4",poster:"/arena-media/trainingsseil-wellen-technik-v1.webp",
    name:"Trainingsseil mit abwechselnden Wellen",portrait:true,
    notes:{
      de:"Prüf zuerst die Befestigung des Seils. Beug die Knie leicht, halte den Rumpf ruhig und lass die Arme abwechselnd kleine Wellen schlagen.",
      en:"Check that the rope is anchored. Bend your knees slightly, keep your torso steady, and make small waves with alternating arms.",
      tr:"İpin sağlam sabitlendiğini kontrol et. Dizlerini hafifçe bük, gövdeni sabit tut ve kollarını sırayla hareket ettirerek küçük dalgalar oluştur.",
      ar:"تأكد أولاً من تثبيت الحبل. اثنِ ركبتيك قليلاً وثبّت جذعك وحرّك الذراعين بالتناوب لصنع موجات صغيرة.",
      fr:"Vérifie d’abord que la corde est bien fixée. Fléchis légèrement les genoux, stabilise le buste et alterne les bras pour former de petites vagues.",
      es:"Comprueba primero que la cuerda esté anclada. Flexiona un poco las rodillas, mantén estable el tronco y alterna los brazos para crear ondas pequeñas.",
      it:"Verifica che la corda sia ben fissata. Piega un po’ le ginocchia, tieni fermo il busto e alterna le braccia per creare piccole onde.",
      pl:"Sprawdź, czy lina jest solidnie zamocowana. Lekko ugnij kolana, trzymaj tułów stabilnie i rób małe fale naprzemiennymi ruchami ramion.",
      uk:"Спочатку перевір кріплення каната. Трохи зігни коліна, тримай тулуб стабільно й почергово роби руками невеликі хвилі.",
      ru:"Сначала проверь крепление каната. Слегка согни колени, держи корпус устойчиво и поочерёдно создавай руками небольшие волны.",
    },
    author:"Julio Lopez",source:"https://www.pexels.com/video/man-exercising-at-gym-13981945/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
  ["stationary-bike",{
    kind:"recorded",src:"/arena-media/ergometer-locker-technik-v1.mp4",poster:"/arena-media/ergometer-locker-technik-v1.webp",
    name:"Locker Rad fahren",
    notes:{de:"Stell den Sattel passend ein und tritt locker und gleichmäßig. Streck das Knie am tiefsten Pedalpunkt nicht ganz durch.",en:"Adjust the saddle and pedal evenly at an easy pace. Keep a little bend in your knee at the bottom of the pedal stroke."},
    author:"shaand jiafitness",source:"https://www.pexels.com/video/woman-exercising-at-the-gym-10381187/",
    license:"Pexels",licenseUrl:"https://www.pexels.com/license/",
  }],
]);
const captions:Record<HomeLanguage,readonly [string,string,string,string]> = {
 de:["Reale Aufnahme","KI-Demo","Quelle","Für die App geschnitten oder komprimiert."],
 en:["Real footage","AI demo","Source","Edited or compressed for the app."],
 tr:["Gerçek çekim","Yapay zekâ demosu","Kaynak","Uygulama için düzenlendi veya sıkıştırıldı."],
 ar:["تصوير حقيقي","عرض بالذكاء الاصطناعي","المصدر","عُدّل أو ضُغط للتطبيق."],
 fr:["Prise de vue réelle","Démo IA","Source","Montage ou compression pour l’application."],
 es:["Grabación real","Demostración con IA","Fuente","Editado o comprimido para la aplicación."],
 it:["Ripresa reale","Demo IA","Fonte","Montato o compresso per l’app."],
 pl:["Prawdziwe nagranie","Demo AI","Źródło","Przycięto lub skompresowano na potrzeby aplikacji."],
 uk:["Реальне відео","Демонстрація ШІ","Джерело","Відредаговано або стиснуто для застосунку."],
 ru:["Реальная съёмка","Демонстрация ИИ","Источник","Отредактировано или сжато для приложения."],
};

const cdcNotice:Record<HomeLanguage,string> = {
 de:"Originalton: Englisch. Die CDC stellen die Aufnahme kostenlos zur Verfügung. Die Nutzung bedeutet keine Empfehlung durch CDC, HHS oder die US-Regierung.",
 en:"Original audio: English. Freely available from CDC. Use does not imply endorsement by CDC, HHS or the U.S. Government.",
 tr:"Orijinal ses İngilizcedir. Video CDC tarafından ücretsiz sunulur. Kullanım CDC, HHS veya ABD hükümetinin onayı anlamına gelmez.",
 ar:"الصوت الأصلي بالإنجليزية. الفيديو متاح مجانًا من CDC. لا يعني استخدامه تأييد CDC أو HHS أو حكومة الولايات المتحدة.",
 fr:"Audio original : anglais. Vidéo disponible gratuitement auprès du CDC. Son utilisation n’implique aucune approbation du CDC, du HHS ou du gouvernement américain.",
 es:"Audio original: inglés. Vídeo disponible gratuitamente en los CDC. Su uso no implica el aval de los CDC, del HHS ni del Gobierno de EE. UU.",
 it:"Audio originale: inglese. Video disponibile gratuitamente presso i CDC. L’uso non implica approvazione da parte di CDC, HHS o governo degli Stati Uniti.",
 pl:"Oryginalny dźwięk: angielski. Nagranie jest dostępne bezpłatnie w CDC. Użycie nie oznacza poparcia CDC, HHS ani rządu USA.",
 uk:"Оригінальний звук: англійська. Відео доступне безкоштовно в CDC. Використання не означає підтримки CDC, HHS або уряду США.",
 ru:"Оригинальная озвучка: английский. Видео доступно бесплатно у CDC. Использование не означает одобрения CDC, HHS или правительством США.",
};

export function hasArenaTechniqueVideo(slug:string) {
  return clips.has(slug);
}

export function ArenaTechniqueVideo({slug,onError}:{slug:string;onError:()=>void}) {
  const {language,direction}=useBodyQuestLocale();
  const clip=clips.get(slug);
  if (!clip) return null;
  const [recorded,generated,source,changes]=captions[language];
  const name=arenaExerciseName({slug,name:clip.name},language);
  return <figure data-arena-technique-video={slug} data-arena-technique-media-kind={clip.kind} lang={language} dir={direction} className="mt-2 overflow-hidden rounded-xl border border-accent/25 bg-black/30">
    <video src={clip.src} poster={clip.poster} aria-label={name} onError={onError} playsInline controls preload="none" muted={slug==="gym-01"} className={clip.kind==="recorded"&&!clip.portrait?"block aspect-video w-full object-contain":"mx-auto block aspect-[9/16] w-full max-w-[16rem] object-contain"}/>
    <figcaption className="space-y-1 px-3 py-2 text-xs">
      <p className="font-semibold text-accent">{name} <span className="font-normal text-muted">· {clip.kind==="recorded"?recorded:generated}</span></p>
      <p lang={clip.notes[language]?language:"de"} dir="auto">{clip.notes[language]??clip.notes.de}</p>
      {clip.kind==="recorded"&&!clip.source&&<p className="text-muted">{source}: {clip.author}. {cdcNotice[language]}</p>}
      {clip.kind==="recorded"&&clip.source&&<p className="text-muted">{source}: <a className="text-accent underline" href={clip.source} target="_blank" rel="noopener noreferrer">{clip.author}</a> · <a className="text-accent underline" href={clip.licenseUrl} target="_blank" rel="noopener noreferrer">{clip.license}</a>. {changes}{clip.license==="CC BY-SA 4.0"&&<span lang="de"> Bearbeiteter Clip und Vorschaubild unter derselben Lizenz.</span>}</p>}
    </figcaption>
  </figure>;
}
