"use client";
import {useCallback,useEffect,useState} from "react";
import {activityTargetKey,dailyMacroTargetKey,parseActivityAdjustment,readActivityTarget,readDailyMacroTarget,type DailyMacroTarget,type ActivityTarget,type activityBudget} from "@/lib/health-activity-targets.mjs";
import {macroGrams,parseNutritionNumber,type GramKey} from "@/lib/health-macros.mjs";
import {savedStepsKey,stepBudgetChoiceKey,readOwnSavedSteps,readStepBudgetChoice,type StepBudgetChoice,type OwnSteps} from "@/lib/health-saved-step-budget.mjs";
const fmt=(n:number)=>n.toLocaleString("de-DE");
const signed=(n:number)=>n>0?`+${fmt(n)}`:fmt(n);

function useDaySetting<T>(key:string|null,parse:(raw:unknown)=>T) {
  const [snapshot,setSnapshot]=useState<{key:string;value:T|null;ready:boolean}|null>(null);
  useEffect(()=>{
    if(!key)return;
    const sync=()=>{
      try{setSnapshot({key,value:parse(JSON.parse(localStorage.getItem(key)??"null")),ready:true});}
      catch{setSnapshot({key,value:null,ready:false});}
    };
    sync();
    const listener=(e:StorageEvent)=>{if(e.key===key||e.key===null)sync()};
    window.addEventListener("storage",listener);
    return ()=>window.removeEventListener("storage",listener);
  },[key,parse]);
  const current=snapshot?.key===key?snapshot:null;
  function save(value:T|null) {
    if(!key||!current?.ready)return false;
    try{
      if(value) localStorage.setItem(key,JSON.stringify(value));
      else localStorage.removeItem(key);
      setSnapshot({key,value,ready:true});
      return true;
    } catch {return false;}
  }
  return {value:current?.value??null,ready:current?.ready===true,save};
}

export function useActivityTarget(owner:string,day:string) {
  return useDaySetting(activityTargetKey(owner,day),readActivityTarget);
}
export function useDailyMacroTarget(owner:string,day:string) {
  return useDaySetting(dailyMacroTargetKey(owner,day),readDailyMacroTarget);
}

export function useOwnStepBudget(owner:string,day:string) {
  const parseSteps=useCallback((raw:unknown)=>readOwnSavedSteps(raw,owner,day),[owner,day]);
  const parseChoice=useCallback((raw:unknown):StepBudgetChoice|null=>readStepBudgetChoice(raw,owner)?{owner,enabled:true,baselineExcludesSteps:true,confirmedBaseline:raw.confirmedBaseline}:null,[owner]);
  const daily=useDaySetting<OwnSteps|null>(savedStepsKey(owner,day),parseSteps);
  const choice=useDaySetting<StepBudgetChoice|null>(stepBudgetChoiceKey(owner),parseChoice);
  return {steps:daily.value,choice:choice.value,ready:daily.ready&&choice.ready,
    saveSteps:(count:number)=>daily.save({owner,day,count}),
    setEnabled:(enabled:boolean,baseline:number)=>choice.save(enabled?{owner,enabled:true,baselineExcludesSteps:true,confirmedBaseline:baseline}:null)};
}

const macroLabels:Record<GramKey,string>={protein:"Eiweiß",carbs:"Kohlenhydrate",fat:"Fett"};
export function HealthDailyMacroTargets({value,baseline,ready,onSave}:{value:DailyMacroTarget|null;baseline:DailyMacroTarget;ready:boolean;onSave:(value:DailyMacroTarget|null)=>boolean}) {
  const [draft,setDraft]=useState<Partial<Record<GramKey,string>>|null>(null);
  const [status,setStatus]=useState("");
  const raw=draft??Object.fromEntries(macroGrams.map(key=>[key,String(value?.[key]??"")]));
  const saved=Boolean(value&&Object.keys(value).length);
  return <details className="rounded-xl border border-accent/20 p-3" data-bodyquest-daily-macro-target>
    <summary className="min-h-9 cursor-pointer py-1 text-sm font-semibold">Makros nur für diesen Tag {saved?"· angepasst":""}</summary>
    <form className="mt-2 grid gap-2" onSubmit={event=>{
      event.preventDefault();
      if(!ready)return;
      const next:DailyMacroTarget={};
      for(const key of macroGrams){
        if(!raw[key]?.trim())continue;
        const parsed=parseNutritionNumber(raw[key],1500);
        if(parsed===null||parsed<.1){setStatus("Bitte gültige Grammwerte eingeben oder das Feld leer lassen.");return;}
        next[key]=parsed;
      }
      if(onSave(Object.keys(next).length?readDailyMacroTarget(next):null)){setDraft(null);setStatus("Tages-Makroziele gespeichert.");}
      else setStatus("Tages-Makroziele konnten nicht gespeichert werden.");
    }}>
      <p className="text-xs text-muted">Leere Felder behalten das reguläre Makroziel. Diese Grammwerte ändern nur diesen Tag, nicht dein Kalorienziel oder deine erfassten Mahlzeiten.</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {macroGrams.map(key=><label key={key} className="grid min-w-0 gap-1 text-xs">{macroLabels[key]} nur an diesem Tag (g)
          <input className="field min-h-11 w-full" inputMode="decimal" maxLength={9}
            placeholder={baseline[key]!==undefined?fmt(baseline[key]):undefined} value={raw[key]??""}
            onChange={event=>{setDraft({...raw,[key]:event.target.value});setStatus("");}} />
        </label>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn-primary min-h-11 text-sm" disabled={!ready}>Tages-Makroziele speichern</button>
        {saved&&<button type="button" className="btn-ghost min-h-11 text-sm" disabled={!ready} onClick={()=>{
          if(onSave(null)){setDraft(null);setStatus("Tages-Makroziele entfernt.");}
          else setStatus("Tages-Makroziele konnten nicht entfernt werden.");
        }}>Tages-Makroziele entfernen</button>}
      </div>
      {status&&<p role="status" className="text-xs text-muted">{status}</p>}
    </form>
  </details>;
}

export function HealthActivityTargets({base,summary,value,ready,onSave,firstStep=false}:{base:number;firstStep?:boolean;summary:ReturnType<typeof activityBudget>;value:ActivityTarget|null;ready:boolean;onSave:(value:ActivityTarget|null)=>boolean}) {
  const [draft,setDraft]=useState<string|null>(null);
  const [draftReflow,setDraftReflow]=useState<boolean|null>(null);
  const [status,setStatus]=useState("");
  const raw=draft??(value?String(value.adjustment):"");
  const parsed=parseActivityAdjustment(raw);
  const reflow=draftReflow??value?.reflow??false;
  const preview=parsed!==null&&base>0?base+parsed:null;
  const valid=preview!==null&&preview>=1000&&preview<=6000;
  return <section className="grid gap-2 rounded-xl border border-accent/20 p-3" aria-labelledby="health-activity-targets" data-bodyquest-activity-targets>
    <h3 id="health-activity-targets" tabIndex={-1} className="scroll-m-4 font-semibold">Tagesziel anpassen</h3>
    <p className="text-sm text-muted">{summary.overlap===null?"Schrittbonus ausgesetzt, weil Workout-Schritte nicht getrennt vorliegen.":<>
      {firstStep?"Ab dem ersten gespeicherten Schritt":"Schritte über 6.000"}: ca. {fmt(summary.stepEstimate)} kcal geschätzt{summary.stepApplied?" · im Ziel enthalten":" · nicht im Ziel enthalten"}.
      {summary.overlap>0&&<> {fmt(summary.overlap)} Workout-Schritte wurden vorher abgezogen.</>}
    </>}</p>
    {summary.workoutEstimate>0&&<p className="text-sm text-muted">Workouts: ca. {fmt(summary.workoutEstimate)} kcal geschätzt{summary.workoutApplied?" · im Ziel enthalten":" · nicht im Ziel enthalten"}.</p>}
    {summary.invalidManual&&<p role="status" className="text-sm text-yellow-300">Die gespeicherte Anpassung passt nicht zum aktuellen Basisziel und wird nicht angewendet.</p>}
    <form className="grid gap-2" onSubmit={event=>{
      event.preventDefault();
      if(parsed===null||!valid||!ready)return;
      if(onSave({adjustment:parsed,reflow})){setDraft(null);setDraftReflow(null);setStatus("Tagesziel angepasst.");}
      else setStatus("Anpassung konnte nicht gespeichert werden.");
    }}>
      <p className="text-xs text-muted">Nach dem Training oder an einem ruhigeren Tag kannst du Kalorien dazurechnen oder abziehen. Dieser Wert ersetzt für den Tag die Schritt- und Workout-Anrechnung, damit Bewegung nicht doppelt zählt. Deine Einträge bleiben unverändert.</p>
      <label className="grid gap-1 text-sm">Anpassung in kcal (+/−)
        <input className="field min-h-11 w-full" type="number" step={1} min={-2000} max={2000}
          value={raw} placeholder="z. B. +200 oder −150" onChange={event=>{setDraft(event.target.value);setStatus("");}} />
      </label>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Anpassung in Schritten von 100 kcal">
        {[-100,100].map(change=><button type="button" key={change} className="btn-ghost min-h-11 text-sm"
          disabled={Math.abs((parsed??0)+change)>2000}
          onClick={()=>{setDraft(String((parsed??0)+change));setStatus("");}}>{signed(change)} kcal</button>)}
      </div>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" checked={reflow} onChange={event=>{setDraftReflow(event.target.checked);setStatus("");}} />
        Prozent-Makros an das Tagesziel anpassen
      </label>
      <p className="text-xs text-muted">Makroziele in Gramm ändern sich nur, wenn du sie selbst bearbeitest.</p>
      {base<=0&&<p className="text-xs text-muted">Lege zuerst ein Basisziel im Kaloriencoach fest.</p>}
      {preview!==null&&parsed!==null&&<p className="text-xs text-muted">{valid?`Vorschau: ${fmt(base)} kcal (${signed(parsed)}) → ${fmt(preview)} kcal`:"Mit Anpassung sind 1.000 bis 6.000 kcal möglich."}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn-primary min-h-11 text-sm" disabled={!ready||!valid}>Für diesen Tag speichern</button>
        {value&&<button type="button" className="btn-ghost min-h-11 text-sm" disabled={!ready} onClick={()=>{
          if(onSave(null)){setDraft(null);setDraftReflow(null);setStatus("Tagesanpassung entfernt.");}
          else setStatus("Anpassung konnte nicht entfernt werden.");
        }}>Anpassung entfernen</button>}
      </div>
      {status&&<p role="status" className="text-xs text-muted">{status}</p>}
    </form>
  </section>;
}

