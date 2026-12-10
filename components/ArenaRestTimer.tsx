"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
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

export function ArenaRestTimer({timer,onChange,controlsDisabled=false,nextCue=null,minimized=false,integrated=false,onToggleMinimized,onResume,wakeRef}: {
  timer:RestTimer;onChange:(timer:RestTimer)=>void;controlsDisabled?:boolean;nextCue?:string|null;
  minimized?:boolean;integrated?:boolean;onToggleMinimized?:()=>void;onResume?:()=>void;wakeRef?:RefObject<(()=>void)|null>;
}) {
  const { language, direction } = useBodyQuestLocale();
  const [heading, remaining, duration, secondsLabel, start, pause, resume, restart, reset, ready, done] = restTimerCopy[language];
  const number = new Intl.NumberFormat(language === "ar" ? "ar-u-nu-arab" : language);

  const audio = useRef<AudioContext|null>(null);
  const armedDeadline = useRef<number|null>(null);
  const consumedDeadline = useRef<number|null>(null);
  const latestUnlock = useRef(0);
  const enabled = useRef(false);
  const [signal,setSignal]=useState(false);
  const [soundStatus,setSoundStatus]=useState<"idle"|"ready"|"blocked">("idle");
  const [vibration,setVibration]=useState(false);
  const [vibrationSupported,setVibrationSupported]=useState(false);
  useEffect(()=>setVibrationSupported(typeof navigator.vibrate==="function"),[]);
  useEffect(()=>()=>{latestUnlock.current++; void audio.current?.close().catch(()=>{}); audio.current=null; },[]);

  const playCue=useCallback((context:AudioContext)=>{
    if(context.state!=="running")return false;
    try {
      // Short and distinct; a modest peak still respects OS/browser output volume.
      const tone=context.createOscillator(),gain=context.createGain();
      const at=context.currentTime;
      tone.frequency.setValueAtTime(740,at);
      tone.frequency.setValueAtTime(988,at+.18);
      tone.frequency.setValueAtTime(1175,at+.36);
      for(const dt of [0,.18,.36]){
        gain.gain.setValueAtTime(0,at+dt);
        gain.gain.linearRampToValueAtTime(.20,at+dt+.018);
        gain.gain.linearRampToValueAtTime(0,at+dt+.145);
      }
      tone.connect(gain);gain.connect(context.destination);
      tone.onended=()=>{tone.disconnect();gain.disconnect();};
      tone.start(at);tone.stop(at+.52);
      return true;
    } catch { return false; }
  },[]);

  const unlockSound=useCallback(async (trial:boolean)=>{
    const seq=++latestUnlock.current;
    try {
      const modern=window.AudioContext;
      const fallback=(window as Window&{webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
      const Audio=modern??fallback;
      if(!Audio)throw new Error("Audio unavailable");
      if(!audio.current||audio.current.state==="closed")audio.current=new Audio();
      const context=audio.current;
      // Enter this from a tap before awaiting; Safari otherwise may reject.
      if(context.state!=="running")await context.resume();
      if(seq!==latestUnlock.current)return;
      if(context.state!=="running"||(trial&&!playCue(context)))throw new Error("Audio locked");
      setSoundStatus("ready");
    } catch {
      if(seq===latestUnlock.current)setSoundStatus("blocked");
    }
  },[playCue]);

  useEffect(()=>{
    if(!wakeRef)return;
    const wake=()=>{if(enabled.current)void unlockSound(false);};
    wakeRef.current=wake;
    return ()=>{if(wakeRef.current===wake)wakeRef.current=null;};
  },[wakeRef,unlockSound]);

  function toggleSignal(){
    enabled.current=!enabled.current;
    setSignal(enabled.current);
    if(enabled.current)void unlockSound(false);
    else {latestUnlock.current++;setSoundStatus("idle");}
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
    const deadline=timer.deadline;
    if((!signal&&!vibration)||deadline===null){armedDeadline.current=null;return;}
    if(running){if(deadline>Date.now())armedDeadline.current=deadline;return;}
    if(armedDeadline.current!==deadline||consumedDeadline.current===deadline)return;
    armedDeadline.current=null;
    consumedDeadline.current=deadline;
    if(document.visibilityState!=="visible"||Date.now()-deadline>1500)return;
    if(vibration){
      try {navigator.vibrate?.([90,65,90]);}catch{}
    }
    if(signal&&(!audio.current||!playCue(audio.current)))setSoundStatus("blocked");
  },[signal,vibration,running,timer.deadline,playCue]);

  function toggle() {
    if(enabled.current)void unlockSound(false);
    const currentTime = Date.now();
    setNow(currentTime);
    onChange(toggleRestTimer(timer, currentTime));
  }

  return (
    <section data-bodyquest-resumable-rest-timer lang={language} dir={direction} aria-labelledby="arena-rest-heading" data-workout-timer-compact={integrated?"true":undefined}
      className={integrated?"relative rounded-lg bg-accent/5 px-2":"space-y-3 rounded-xl border border-accent/30 bg-surface p-3 shadow-lg sm:p-4"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="arena-rest-heading" className={integrated?"text-xs font-semibold":"font-semibold"}>{heading}</h3>
        <span role="timer" aria-label={remaining} dir="ltr" className={`font-display font-bold tabular-nums text-accent ${integrated?"text-2xl":"text-3xl"}`}>{formatRest(left).replace(/[0-9]/g, digit => number.format(Number(digit)))}</span>
        {integrated&&onToggleMinimized&&<button type="button" className="btn-ghost min-h-11 px-2 text-xs" lang="de"
          aria-expanded={!minimized} aria-controls="arena-rest-controls" onClick={onToggleMinimized}>
          {minimized?"Timer öffnen":"Timer schließen"}
        </button>}
      </div>
      {!integrated&&(onToggleMinimized||onResume)&&<div className="flex flex-wrap gap-2" lang="de">
        {onToggleMinimized&&<button type="button" className="btn-ghost min-h-11 px-2 text-sm" aria-expanded={!minimized} aria-controls="arena-rest-controls" onClick={onToggleMinimized}>
          {minimized?"Timer öffnen":"Timer minimieren"}
        </button>}
        {onResume&&<button type="button" className="btn-primary min-h-11 px-2 text-sm" onClick={onResume}>Zum Workout</button>}
      </div>}
      <div id="arena-rest-controls" hidden={minimized} className={integrated
        ?"absolute inset-x-0 top-full z-10 mt-1 max-h-[min(48dvh,26rem)] space-y-3 overflow-y-auto overscroll-contain rounded-xl border border-accent/30 bg-surface p-3 shadow-lg"
        :"space-y-3"}>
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
      <button type="button" lang="de" className="btn-ghost min-h-11 px-2 text-sm" onClick={()=>void unlockSound(true)}>🔊 Ton testen</button>
      {soundStatus==="blocked"&&<p lang="de" role="status" className="text-sm text-accent">Ton blockiert. Tippe auf „Ton testen“ und prüfe die Medienlautstärke.</p>}
      {soundStatus==="ready"&&<p lang="de" role="status" className="text-xs text-muted">Ton bereit{signal?" und für das Pausenende eingeschaltet":". Für das Pausenende bitte einschalten"}.</p>}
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
      </div>
      <p role="status" className={integrated?"sr-only":"text-sm text-muted"}>{left === 0 ? done : ready}</p>
      {left===0&&nextCue&&<p lang="de" role="status" className={integrated?"py-1 text-xs font-semibold text-accent":"text-sm font-semibold text-accent"}>Als Nächstes: {nextCue}. Starte selbst, wenn du bereit bist.</p>}
    </section>
  );
}
