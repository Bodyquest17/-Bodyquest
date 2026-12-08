"use client";
import {useState} from "react";
import {useBodyQuestLocale} from "@/lib/use-bodyquest-locale";
import {arenaSetLoggerCopy} from "@/lib/arena-set-logger-copy";
import {repSuggestion,type SetEntry,type SetLog} from "@/lib/arena-set-log.mjs";

const draftOnly={
  de:"Wiederholungen sind optional und bleiben nur im laufenden Workout.",
  en:"Reps are optional and only kept in this workout draft.",
  tr:"Tekrarlar isteğe bağlıdır ve yalnızca bu antrenman taslağında kalır.",
  ar:"التكرارات اختيارية وتبقى في مسودة هذا التمرين فقط.",
  fr:"Les répétitions sont facultatives et restent dans le brouillon de cette séance.",
  es:"Las repeticiones son opcionales y solo quedan en el borrador de este entrenamiento.",
  it:"Le ripetizioni sono facoltative e restano nella bozza di questo allenamento.",
  pl:"Powtórzenia są opcjonalne i zostają tylko w szkicu tego treningu.",
  uk:"Повторення необов’язкові й зберігаються лише в чернетці цього тренування.",
  ru:"Повторы необязательны и остаются только в черновике этой тренировки.",
} as const;

export function ArenaSetLogger({name,target,count,log,busy,onAdd,onRemove}:{
  name:string;target:string;count:number;log:SetLog;busy:boolean;
  onAdd:(entry:SetEntry)=>void;onRemove:()=>void;
}){
  const {language,direction}=useBodyQuestLocale();
  const [repsLabel,,,,,addLabel,doneLabel,removeLabel,undoLabel,setsLabel,lastLabel]=arenaSetLoggerCopy[language];
  const format=new Intl.NumberFormat(language==="ar"?"ar-u-nu-arab":language).format;
  const setCount=language==="de"?`${format(count)} ${count===1?"Satz":setsLabel}`:`${setsLabel}: ${format(count)}`;
  const suggested=repSuggestion(target);
  const [reps,setReps]=useState("");
  const normalized=reps.replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)%16));
  const parsed=/^(?:[1-9]\d?|100)$/.test(normalized)?Number(normalized):null;
  const previous=log.at(-1);
  function confirm(){
    onAdd({reps:parsed,seconds:null});
    setReps("");
  }
  return <div data-bodyquest-set-logger lang={language} dir={direction} className="mt-3 grid gap-2">
    {suggested!==null&&<label className="grid gap-1 text-sm">{repsLabel}
      <input className="field min-h-11" aria-label={`${repsLabel}: ${name}`} inputMode="numeric" maxLength={3}
        disabled={busy} placeholder={target} value={reps} onChange={event=>setReps(event.currentTarget.value)} />
    </label>}
    <p className="text-xs text-muted">{draftOnly[language]}</p>
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn-primary min-h-11" aria-label={`${addLabel}: ${name}`}
        disabled={busy||count>=20||normalized!==""&&parsed===null} onClick={confirm}>{doneLabel}</button>
    </div>
    {log.length>1&&log.some(entry=>entry?.reps!=null)&&<p className="text-xs text-muted">
      {repsLabel}: {log.map((entry,i)=>entry?.reps!=null?`${format(i+1)}: ${format(entry.reps)}`:null).filter(Boolean).join(" · ")}
    </p>}
    <div className="flex items-center justify-between gap-2">
      <p className="text-sm text-muted">{setCount}{previous?.reps!=null?" · "+lastLabel.replace("{n}",format(previous.reps)):""}</p>
      <button type="button" className="btn-ghost min-h-11 px-2 text-sm" aria-label={`${removeLabel}: ${name}`}
        disabled={busy||count===0} onClick={onRemove}>{undoLabel}</button>
    </div>
  </div>;
}
