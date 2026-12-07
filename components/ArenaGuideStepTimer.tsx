"use client";

import {useEffect,useState} from "react";
import {Pause,Play,Timer} from "lucide-react";
import {cardioTimerCopy} from "@/lib/arena-cardio-timer-copy";
import type {HomeLanguage} from "@/lib/home-locale";

type StepCopy=readonly [title:string,start:string,finished:string];
const copy={
  de:["Übungs-Timer","Timer starten","Zeit abgelaufen. Wechsle selbst, wenn du bereit bist."],
  en:["Exercise timer","Start timer","Time is up. Move on when you’re ready."],
  tr:["Egzersiz zamanlayıcısı","Zamanlayıcıyı başlat","Süre doldu. Hazır olduğunda sonraki adıma geç."],
  ar:["مؤقّت التمرين","ابدأ المؤقّت","انتهى الوقت. انتقل إلى الخطوة التالية عندما تكون مستعدًا."],
  fr:["Minuteur d’exercice","Démarrer le minuteur","Temps écoulé. Passe à la suite quand tu veux."],
  es:["Temporizador del ejercicio","Iniciar temporizador","Se acabó el tiempo. Continúa cuando quieras."],
  it:["Timer dell’esercizio","Avvia il timer","Tempo scaduto. Passa al prossimo passo quando vuoi."],
  pl:["Minutnik ćwiczenia","Uruchom minutnik","Czas minął. Przejdź dalej, kiedy będziesz gotowy."],
  uk:["Таймер вправи","Запустити таймер","Час вийшов. Переходь далі, коли будеш готовий."],
  ru:["Таймер упражнения","Запустить таймер","Время вышло. Переходи дальше, когда будешь готов."],
} as const satisfies Record<HomeLanguage,StepCopy>;

export function ArenaGuideStepTimer({seconds,language}:{seconds:number;language:HomeLanguage}){
  const [title,start,finished]=copy[language];
  const [,,,,remainingLabel,ready,running,paused,,,,pause,resume,restart]=cardioTimerCopy[language];
  const total=seconds*1000;
  const [remaining,setRemaining]=useState(total);
  const [deadline,setDeadline]=useState<number|null>(null);
  const [begun,setBegun]=useState(false);
  useEffect(()=>{
    if(deadline===null)return;
    const sync=()=>{
      const next=Math.max(0,deadline-Date.now());
      setRemaining(next);
      if(next===0)setDeadline(null);
    };
    sync();
    const id=window.setInterval(sync,200);
    document.addEventListener("visibilitychange",sync);
    return ()=>{window.clearInterval(id);document.removeEventListener("visibilitychange",sync);};
  },[deadline]);

  function toggle(){
    if(deadline!==null){
      setRemaining(Math.max(0,deadline-Date.now()));
      setDeadline(null);
    }else{
      const duration=remaining===0?total:remaining;
      setRemaining(duration);
      setDeadline(Date.now()+duration);
      setBegun(true);
    }
  }

  const isRunning=deadline!==null;
  const elapsed=begun&&remaining===0;
  const whole=Math.ceil(remaining/1000);
  const locale=language==="ar"?"ar-u-nu-arab":language;
  const minutes=new Intl.NumberFormat(locale).format(Math.floor(whole/60));
  const tail=new Intl.NumberFormat(locale,{minimumIntegerDigits:2}).format(whole%60);
  return <section aria-label={title} className="grid gap-1 rounded-lg border border-accent/25 p-2.5 text-sm" data-bodyquest-guide-step-timer>
    <p className="flex items-center gap-2 font-semibold text-accent"><Timer size={16} aria-hidden="true"/>{title}</p>
    <p role="timer" aria-label={remainingLabel} dir="ltr" className="justify-self-start text-2xl font-bold tabular-nums">{minutes}:{tail}</p>
    <p role="status" className="text-xs text-muted">{elapsed?finished:isRunning?running:begun?paused:ready}</p>
    <button type="button" className="btn-ghost min-h-11 justify-self-start [overflow-wrap:anywhere]" onClick={toggle}>
      {isRunning?<Pause size={15} aria-hidden="true"/>:<Play size={15} aria-hidden="true"/>}
      {isRunning?pause:elapsed?restart:begun?resume:start}
    </button>
  </section>;
}
