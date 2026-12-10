"use client";
import {useState} from "react";
import {useBodyQuestLocale} from "@/lib/use-bodyquest-locale";
import {arenaSetLoggerCopy} from "@/lib/arena-set-logger-copy";
import {normalizeSetDigits,parseSetWeight,repSuggestion,type SetEntry,type SetLog} from "@/lib/arena-set-log.mjs";

const draftOnly={
  de:"Wiederholungen und Satzgewichte sind optional und bleiben nur im laufenden Workout.",
  en:"Reps and per-set weights are optional and only kept in this workout draft.",
  tr:"Tekrarlar ve set ağırlıkları isteğe bağlıdır ve yalnızca bu taslakta kalır.",
  ar:"التكرارات وأوزان المجموعات اختيارية وتبقى في مسودة هذا التمرين فقط.",
  fr:"Les répétitions et le poids par série sont facultatifs et restent dans le brouillon.",
  es:"Las repeticiones y el peso por serie son opcionales y solo quedan en este borrador.",
  it:"Le ripetizioni e il peso per serie sono facoltativi e restano nella bozza.",
  pl:"Powtórzenia i ciężar w serii są opcjonalne i pozostają w tym szkicu.",
  uk:"Повторення та вага підходу необов’язкові й зберігаються лише в цій чернетці.",
  ru:"Повторы и вес в подходе необязательны и остаются только в этом черновике.",
} as const;

const editCopy={
  de:["Erfasste Sätze bearbeiten","Gewicht (kg)","Speichern"],
  en:["Edit recorded sets","Weight (kg)","Save"],
  tr:["Kaydedilen setleri düzenle","Ağırlık (kg)","Kaydet"],
  ar:["تعديل المجموعات المسجلة","الوزن (كغ)","حفظ"],
  fr:["Modifier les séries notées","Poids (kg)","Enregistrer"],
  es:["Editar series registradas","Peso (kg)","Guardar"],
  it:["Modifica le serie registrate","Peso (kg)","Salva"],
  pl:["Edytuj zapisane serie","Ciężar (kg)","Zapisz"],
  uk:["Змінити записані підходи","Вага (кг)","Зберегти"],
  ru:["Изменить записанные подходы","Вес (кг)","Сохранить"],
} as const;

function parseReps(text:string){
  const value=normalizeSetDigits(text.trim());
  return /^(?:[1-9]\d?|100)$/.test(value)?Number(value):null;
}

function RecordedSet({entry,index,enabled,weightEnabled,labels,onSave}:{
  entry:SetEntry|null;index:number;enabled:boolean;weightEnabled:boolean;
  labels:readonly [string,string,string];onSave:(entry:SetEntry)=>void;
}){
  const [repsLabel,weightLabel,saveLabel]=labels;
  const [reps,setReps]=useState(entry?.reps==null?"":String(entry.reps));
  const [weight,setWeight]=useState(entry?.weightKg==null?"":String(entry.weightKg));
  const parsed=parseReps(reps), kg=parseSetWeight(weight);
  return <div className="grid gap-2 rounded-lg border border-accent/20 p-2" role="group" aria-label={String(index+1)}>
    <p className="text-sm font-semibold">#{index+1}</p>
    <label className="grid gap-1 text-sm">{repsLabel}
      <input className="field min-h-11" aria-label={repsLabel+" · #"+(index+1)} inputMode="numeric" maxLength={3}
        disabled={!enabled} value={reps} onChange={event=>setReps(event.currentTarget.value)} />
    </label>
    {weightEnabled&&<label className="grid gap-1 text-sm">{weightLabel}
      <input className="field min-h-11" aria-label={weightLabel+" · #"+(index+1)} inputMode="decimal" maxLength={7}
        disabled={!enabled} value={weight} onChange={event=>setWeight(event.currentTarget.value)} />
    </label>}
    <button type="button" className="btn-ghost min-h-11" aria-label={saveLabel+" · #"+(index+1)}
      disabled={!enabled||Boolean(reps.trim())&&parsed===null||weightEnabled&&Boolean(weight.trim())&&kg===null}
      onClick={()=>onSave({reps:parsed,seconds:entry?.seconds??null,...(weightEnabled&&kg!==null?{weightKg:kg}:{})})}>{saveLabel}</button>
  </div>;
}

export function ArenaSetLogger({name,target,count,log,busy,running,anotherRunning,pendingReps,onPendingReps,weight,onWeight,onStart,onCancel,onFinish,onEdit,onRemove}:{
  name:string;target:string;count:number;log:SetLog;busy:boolean;running:boolean;anotherRunning:boolean;pendingReps:string;onPendingReps:(value:string)=>void;
  weight?:string;onWeight?:(value:string)=>void;
  onStart:()=>void;onCancel:()=>void;onFinish:(entry:SetEntry)=>boolean;onEdit:(index:number,entry:SetEntry)=>void;onRemove:()=>void;
}){
  const {language,direction}=useBodyQuestLocale();
  const [repsLabel,startLabel,,,cancelLabel,,doneLabel,removeLabel,undoLabel,setsLabel,lastLabel]=arenaSetLoggerCopy[language];
  const [editLabel,weightLabel,saveLabel]=editCopy[language];
  const format=new Intl.NumberFormat(language==="ar"?"ar-u-nu-arab":language).format;
  const setCount=language==="de"?`${format(count)} ${count===1?"Satz":setsLabel}`:`${setsLabel}: ${format(count)}`;
  const suggested=repSuggestion(target);
  const reps=running?pendingReps:"";
  const parsed=parseReps(reps);
  const kg=parseSetWeight(weight);
  const previous=log.at(-1);
  function confirm(){
    onFinish({reps:parsed,seconds:null,...(kg===null?{}:{weightKg:kg})});
  }
  return <div data-bodyquest-set-logger lang={language} dir={direction} className="mt-3 grid gap-2">
    {suggested!==null&&<label className="grid gap-1 text-sm">{repsLabel}
      <input className="field min-h-11" aria-label={`${repsLabel}: ${name}`} inputMode="numeric" maxLength={3}
        disabled={busy||!running} placeholder={target} value={reps} onChange={event=>onPendingReps(event.currentTarget.value)} />
    </label>}
    {onWeight&&<label className="grid gap-1 text-sm">{weightLabel}
      <input className="field min-h-11" aria-label={`${weightLabel}: ${name}`} inputMode="decimal" maxLength={7}
        disabled={busy||anotherRunning} value={weight??""} onChange={event=>onWeight(normalizeSetDigits(event.currentTarget.value).replace(/[،٫,]/g,"."))} />
    </label>}
    <p className="text-xs text-muted">{draftOnly[language]}</p>
    <div className="flex flex-wrap gap-2">
      {running?<><button type="button" className="btn-primary min-h-11" aria-label={`${doneLabel}: ${name}`}
        disabled={busy||count>=20||Boolean(reps.trim())&&parsed===null||Boolean(weight?.trim())&&kg===null} onClick={confirm}>{doneLabel}</button>
        <button type="button" className="btn-ghost min-h-11" onClick={onCancel} disabled={busy}>{cancelLabel}</button></>
        :<button type="button" className="btn-primary min-h-11" aria-label={`${startLabel}: ${name}`} disabled={busy||anotherRunning||count>=20} onClick={onStart}>{startLabel}</button>}
    </div>
    {count>0&&<details className="rounded-lg border border-accent/20 p-2">
      <summary className="min-h-11 cursor-pointer content-center font-semibold">{editLabel}</summary>
      <div className="grid gap-2 pt-2">{Array.from({length:count},(_,index)=><RecordedSet
        key={index} entry={log[index]??null} index={index} enabled={!busy&&!anotherRunning&&!running}
        labels={[repsLabel,weightLabel,saveLabel]} weightEnabled={Boolean(onWeight)} onSave={entry=>onEdit(index,entry)} />)}</div>
    </details>}
    <div className="flex items-center justify-between gap-2">
      <p className="text-sm text-muted">{setCount}{previous?.reps!=null?" · "+lastLabel.replace("{n}",format(previous.reps)):""}{previous?.weightKg!==undefined?" · "+format(previous.weightKg)+" kg":""}</p>
      <button type="button" className="btn-ghost min-h-11 px-2 text-sm" aria-label={`${removeLabel}: ${name}`}
        disabled={busy||anotherRunning||running||count===0} onClick={onRemove}>{undoLabel}</button>
    </div>
  </div>;
}
