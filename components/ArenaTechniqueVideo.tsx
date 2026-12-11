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
  ["gym-01",{
    kind:"recorded",src:"/arena-media/brustpresse-technik-v1.mp4",poster:"/arena-media/brustpresse-technik-v1.webp",
    name:"Brustpresse",
    notes:{
      de:"Sitz und Rücken stabil halten. Die Griffe nach vorn drücken, ohne die Handgelenke abzuknicken. Kontrolliert zurückführen.",
      en:"Keep your seat and back steady. Press the handles forward with your wrists straight, then return under control.",
      ru:"Сохраняй устойчивое положение на сиденье и опору для спины. Выжми рукоятки вперёд, не сгибая запястья, затем плавно верни их.",
    },
    author:"Mixkit",source:"https://mixkit.co/free-stock-video/man-exercising-on-chest-press-machine-in-gym-100538/",
    license:"Mixkit Stock Video Free License",licenseUrl:"https://mixkit.co/license/modal/videoFree/",
  }],
  ["gym-02",{
    kind:"recorded",src:"/arena-media/bankdruecken-technik-v1.mp4",poster:"/arena-media/bankdruecken-technik-v1.webp",
    name:"Bankdrücken mit Langhantel",
    notes:{
      de:"Sicherheitsablagen passend einstellen. Stange ruhig zur unteren Brust senken und ohne Abfedern wieder nach oben drücken.",
      en:"Set the safety arms to the right height. Lower the bar toward your lower chest, then press up without bouncing.",
      ru:"Настрой высоту страховочных упоров. Плавно опусти гриф к нижней части груди и выжми вверх без отбива.",
    },
    author:"FitnessScape",source:"https://commons.wikimedia.org/wiki/File:Bench_press_-_exercise_demonstration_video.webm",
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
