"use client";

import { useEffect, useRef, useState } from "react";
import { formatRest, initialRestTimer, restTimerLeft, restPresets, toggleRestTimer, type RestTimer } from "@/lib/restTimer.mjs";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";
import { restTimerCopy } from "@/lib/arena-rest-timer-copy";

const signalCopy = {
  de:"Signal am Pausenende",en:"Signal when rest ends",tr:"Dinlenme bitince uyar",
  ar:"تنبيه عند انتهاء الراحة",fr:"Signal à la fin de la pause",es:"Aviso al terminar la pausa",
  it:"Segnale a fine pausa",pl:"Sygnał po zakończeniu przerwy",
  uk:"Сигнал наприкінці паузи",ru:"Сигнал в конце паузы",
} as const;

const vibrationCopy = {
  de:"Vibration am Pausenende",en:"Vibrate when rest ends",tr:"Dinlenme bitince titreşim",
  ar:"اهتزاز عند انتهاء الراحة",fr:"Vibrer à la fin de la pause",es:"Vibrar al terminar la pausa",
  it:"Vibrazione a fine pausa",pl:"Wibracja po zakończeniu przerwy",
  uk:"Вібрація наприкінці паузи",ru:"Вибрация в конце паузы",
} as const;

export function ArenaRestTimer({timer, onChange, controlsDisabled=false, nextCue=null}: {timer: RestTimer; onChange: (timer: RestTimer) => void; controlsDisabled?:boolean; nextCue?:string|null}) {
  const { language, direction } = useBodyQuestLocale();
  const [heading, remaining, duration, secondsLabel, start, pause, resume, restart, reset, ready, done] = restTimerCopy[language];
  const number = new Intl.NumberFormat(language === "ar" ? "ar-u-nu-arab" : language);

  const audio = useRef<AudioContext|null>(null);
  const armedDeadline = useRef<number|null>(null);
  const [signal,setSignal]=useState(false);
  const [vibration,setVibration]=useState(false);
  const [vibrationSupported,setVibrationSupported]=useState(false);
  useEffect(()=>setVibrationSupported(typeof navigator.vibrate==="function"),[]);
  useEffect(()=>()=>{ void audio.current?.close().catch(()=>{}); },[]);
  function toggleSignal(){
    if(signal){ setSignal(false); return; }
    setSignal(true);
    try {
      if(typeof AudioContext!=="undefined"){
        audio.current??=new AudioContext();
        void audio.current.resume().catch(()=>{});
      }
    } catch { /* Vibration or the visible timer can still be used. */ }
  }

  const [now, setNow] = useState(() => Date.now());
  const left = restTimerLeft(timer, now);
  const running = timer.deadline !== null && left > 0;

  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    tick();
    const interval = window.setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [running, timer.deadline]);

  useEffect(()=>{
    if((!signal&&!vibration)||timer.deadline===null){ armedDeadline.current=null; return; }
    if(running){ armedDeadline.current=timer.deadline; return; }
    if(armedDeadline.current!==timer.deadline)return;
    armedDeadline.current=null;
    if(document.visibilityState!=="visible"||Date.now()-timer.deadline>1500)return;
    if(vibration){
      try { navigator.vibrate?.([90,65,90]); } catch { /* Optional, not supported consistently. */ }
    }
    const context=audio.current;
    if(!signal||context?.state!=="running")return;
    try {
      // A quiet two-note cue; one short cue per visible countdown.
      const oscillator=context.createOscillator(),gain=context.createGain();
      const at=context.currentTime;
      oscillator.frequency.setValueAtTime(660,at);
      oscillator.frequency.setValueAtTime(880,at+.13);
      gain.gain.setValueAtTime(0,at);
      gain.gain.linearRampToValueAtTime(.055,at+.015);
      gain.gain.linearRampToValueAtTime(0,at+.11);
      gain.gain.linearRampToValueAtTime(.065,at+.15);
      gain.gain.linearRampToValueAtTime(0,at+.28);
      oscillator.connect(gain);gain.connect(context.destination);
      oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
      oscillator.start(at);oscillator.stop(at+.29);
    } catch { /* The visible cue remains available if audio is unavailable. */ }
  },[signal,vibration,running,timer.deadline]);

  function toggle() {
    const currentTime = Date.now();
    setNow(currentTime);
    onChange(toggleRestTimer(timer, currentTime));
  }

  return (
    <section data-bodyquest-resumable-rest-timer lang={language} dir={direction} aria-labelledby="arena-rest-heading" className="space-y-3 rounded-xl border border-accent/30 bg-accent/5 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="arena-rest-heading" className="font-semibold">{heading}</h3>
        <span role="timer" aria-label={remaining} dir="ltr" className="font-display text-3xl font-bold tabular-nums text-accent">{formatRest(left).replace(/[0-9]/g, digit => number.format(Number(digit)))}</span>
      </div>
      <label className="grid gap-1 text-sm">
        {duration}
        <select className="field min-h-11 w-full" disabled={running||controlsDisabled} value={timer.preset}
          onChange={event=>onChange(initialRestTimer(Number(event.target.value)))}>
          {restPresets.map(seconds => <option key={seconds} value={seconds}>{secondsLabel.replace("{n}", number.format(seconds))}</option>)}
        </select>
      </label>
      <button type="button" className="btn-ghost min-h-11 px-2 text-sm" aria-pressed={signal} onClick={toggleSignal}>
        {signalCopy[language]}
      </button>
      {vibrationSupported&&<button type="button" className="btn-ghost min-h-11 px-2 text-sm" aria-pressed={vibration} onClick={()=>setVibration(value=>!value)}>
        {vibrationCopy[language]}
      </button>}
      {language==="de"&&<p className="text-xs text-muted">Ton und Vibration sind optional. Im Hintergrund oder bei gesperrtem Bildschirm können Signale ausbleiben.</p>}
      <div className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
        <button type="button" onClick={toggle} disabled={controlsDisabled} className="btn-primary min-h-11 min-w-0 px-2 [overflow-wrap:anywhere]">
          {running ? pause : !left ? restart : left === timer.preset * 1000 ? start : resume}
        </button>
        <button type="button" onClick={() => onChange(initialRestTimer(timer.preset))} disabled={controlsDisabled} className="btn-ghost min-h-11 min-w-0 px-2 [overflow-wrap:anywhere]">{reset}</button>
      </div>
      <p role="status" className="text-sm text-muted">{left === 0 ? done : ready}</p>
      {left===0&&nextCue&&<p lang="de" role="status" className="text-sm font-semibold text-accent">Als Nächstes: {nextCue}. Starte selbst, wenn du bereit bist.</p>}
    </section>
  );
}
