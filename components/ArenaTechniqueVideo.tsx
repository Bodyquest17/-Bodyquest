"use client";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import { arenaExerciseName } from "@/lib/arenaExerciseName.mjs";
import type { HomeLanguage } from "@/lib/home-locale";

type Notes = Readonly<Partial<Record<HomeLanguage,string>> & {de:string}>;
type BaseClip = {src:string;poster:string;name:string;notes:Notes};
type Clip = BaseClip & ({kind:"generated"}|{kind:"recorded";author:string;source:string;license:string;licenseUrl:string});
const clips: ReadonlyMap<string,Clip> = new Map([
  ["bodyweight-06", {
    kind:"generated",
    src:"/arena-media/kniebeugen-technik-v1.mp4",
    poster:"/arena-media/kniebeugen-technik-v1.webp",
    name:"Kniebeuge ohne Gewicht",
    notes:{de:"Hände locker vor der Brust zusammenhalten. Füße am Boden lassen, Hüfte und Knie gemeinsam beugen und dich kontrolliert aufrichten."},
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

const chestPressSource = "https://workouts.fitbe.io/de/exercises/machine-chest-press";
const externalChestPressLabels:Record<HomeLanguage,string> = {
 de:"Brustpresse an der Maschine: Video bei Fitbe ansehen (externer Link)",
 en:"Machine chest press: watch the video on Fitbe (external link)",
 tr:"Makinede göğüs presi: videoyu Fitbe’de izle (harici bağlantı)",
 ar:"ضغط الصدر على الجهاز: شاهد الفيديو على Fitbe (رابط خارجي)",
 fr:"Développé assis à la machine : voir la vidéo sur Fitbe (lien externe)",
 es:"Press de pecho en máquina: ver el vídeo en Fitbe (enlace externo)",
 it:"Chest press alla macchina: guarda il video su Fitbe (link esterno)",
 pl:"Wyciskanie na maszynie: obejrzyj film w Fitbe (link zewnętrzny)",
 uk:"Жим від грудей у тренажері: переглянути відео на Fitbe (зовнішнє посилання)",
 ru:"Жим от груди в тренажёре: посмотреть видео на Fitbe (внешняя ссылка)",
};
export function ArenaExternalTechniqueLink({slug}:{slug:string}) {
  const {language,direction}=useBodyQuestLocale();
  if (slug!=="gym-01") return null;
  return <a data-arena-external-technique={slug} href={chestPressSource} target="_blank" rel="noopener noreferrer" lang={language} dir={direction} className="mt-2 inline-flex min-h-11 items-center rounded-lg border border-accent/25 px-3 py-2 text-sm text-accent underline">{externalChestPressLabels[language]}</a>;
}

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
    <video src={clip.src} poster={clip.poster} aria-label={name} onError={onError} playsInline controls preload="none" className={clip.kind==="recorded"?"block aspect-video w-full object-contain":"mx-auto block aspect-[9/16] w-full max-w-[16rem] object-contain"}/>
    <figcaption className="space-y-1 px-3 py-2 text-xs">
      <p className="font-semibold text-accent">{name} <span className="font-normal text-muted">· {clip.kind==="recorded"?recorded:generated}</span></p>
      <p lang={clip.notes[language]?language:"de"} dir="auto">{clip.notes[language]??clip.notes.de}</p>
      {clip.kind==="recorded"&&<p className="text-muted">{source}: <a className="text-accent underline" href={clip.source} target="_blank" rel="noopener noreferrer">{clip.author}</a> · <a className="text-accent underline" href={clip.licenseUrl} target="_blank" rel="noopener noreferrer">{clip.license}</a>. {changes}</p>}
    </figcaption>
  </figure>;
}
