"use client";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import { arenaExerciseName } from "@/lib/arenaExerciseName.mjs";
import type { HomeLanguage } from "@/lib/home-locale";

type Notes = Readonly<Partial<Record<HomeLanguage,string>> & {de:string}>;
type BaseClip = {src:string;poster:string;name:string;notes:Notes};
type Clip = BaseClip & ({kind:"generated"}|{kind:"recorded";author:string;source:string;license:string;licenseUrl:string}|{kind:"recorded";author:string;source?:never;license?:never;licenseUrl?:never});
const clips: ReadonlyMap<string,Clip> = new Map([
  ["bodyweight-06", {
    kind:"generated",
    src:"/arena-media/kniebeugen-technik-v1.mp4",
    poster:"/arena-media/kniebeugen-technik-v1.webp",
    name:"Kniebeuge ohne Gewicht",
    notes:{de:"Hände locker vor der Brust zusammenhalten. Füße am Boden lassen, Hüfte und Knie gemeinsam beugen und dich kontrolliert aufrichten."},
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
    <video src={clip.src} poster={clip.poster} aria-label={name} onError={onError} playsInline controls preload="none" muted={slug==="gym-01"} className={clip.kind==="recorded"?"block aspect-video w-full object-contain":"mx-auto block aspect-[9/16] w-full max-w-[16rem] object-contain"}/>
    <figcaption className="space-y-1 px-3 py-2 text-xs">
      <p className="font-semibold text-accent">{name} <span className="font-normal text-muted">· {clip.kind==="recorded"?recorded:generated}</span></p>
      <p lang={clip.notes[language]?language:"de"} dir="auto">{clip.notes[language]??clip.notes.de}</p>
      {clip.kind==="recorded"&&!clip.source&&<p className="text-muted">{source}: {clip.author}. {cdcNotice[language]}</p>}
      {clip.kind==="recorded"&&clip.source&&<p className="text-muted">{source}: <a className="text-accent underline" href={clip.source} target="_blank" rel="noopener noreferrer">{clip.author}</a> · <a className="text-accent underline" href={clip.licenseUrl} target="_blank" rel="noopener noreferrer">{clip.license}</a>. {changes}</p>}
    </figcaption>
  </figure>;
}
