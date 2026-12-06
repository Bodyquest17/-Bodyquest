"use client";
import { useEffect, useRef, useState } from "react";
import {microGoalStorageKey,parseMicroGoals} from "@/lib/daily-micros.mjs";
import type {CatalogSupplement} from "@/lib/supplement-catalog.mjs";
import {HealthRecentSupplements} from "@/components/HealthRecentSupplements";
import {HealthSupplementCatalog} from "@/components/HealthSupplementCatalog";
import {labelledPortion,ManualMicroFields,MicroRows} from "@/components/HealthSupplementMicros";
import {parseManualMicros,scaleMicroAmounts,type MicroFields} from "@/lib/supplement-micros.mjs";
import { Trash2 } from "lucide-react";
import {
  allocateMacroCalories, exampleMacroGoals, exampleMacroSplit, macroCalorieEstimate, macroGrams, macroNutrients,
  macroSplitTotal, nutrientBalance, nutritionStorageKey, parseMacroGoals, parseMacroSplitFields, resolveMacroGoals,
  parseNutritionNumber, parseSupplements, supplementLimit, supplementNutrition, zeros,
  type GramKey, type MacroGoals, type MacroKey, type NutritionSupplement, type NutritionValues, type SupplementMode,
} from "@/lib/health-macros.mjs";

const names:Record<MacroKey,string>={kcal:"Kalorien",protein:"Eiweiß",carbs:"Kohlenhydrate",fat:"Fett"};
const percent=(n:number)=>n.toLocaleString("de-DE",{maximumFractionDigits:2});
const field="field min-h-11 w-full min-w-0 text-sm";
const fmt=(n:number)=>n.toLocaleString("de-DE",{maximumFractionDigits:1});
const blank=()=>({kcal:"",protein:"",carbs:"",fat:""});
const unit=(key:MacroKey)=>key==="kcal"?"kcal":"g";
const print=(key:MacroKey,n:number)=>fmt(n)+" "+unit(key);

function useLocalNutrition<T>(key:string|null,parse:(raw:unknown)=>T) {
  const [snapshot,setSnapshot]=useState<{key:string;value:T;ok:boolean}|null>(null);
  useEffect(()=>{
    if(!key)return;
    const sync=()=>{
      try{setSnapshot({key, value:parse(JSON.parse(localStorage.getItem(key)??"null")),ok:true});}
      catch{setSnapshot({key,value:parse(null),ok:false});}
    };
    sync();
    const listener=(e:StorageEvent)=>{if(e.key===key||e.key===null)sync()};
    window.addEventListener("storage",listener);
    return()=>window.removeEventListener("storage",listener);
  },[key,parse]);
  function write(update:(last:T)=>T) {
    if(!key||snapshot?.key!==key||!snapshot?.ok)return false;
    try{
      const latest=parse(JSON.parse(localStorage.getItem(key)??"null"));
      const value=update(latest);
      localStorage.setItem(key,JSON.stringify(value));
      setSnapshot({key,value,ok:true});
      return true;
    } catch { return false; }
  }
  return {value:key&&snapshot?.key===key?snapshot.value:parse(null),ready:Boolean(key&&snapshot?.key===key&&snapshot?.ok),write};
}
export function useNutritionMacros(ownerId:string,date:string) {
  const goals=useLocalNutrition(nutritionStorageKey(ownerId,"goals"),parseMacroGoals);
  const supplements=useLocalNutrition(nutritionStorageKey(ownerId,"supplements",date),parseSupplements);
  const microGoals=useLocalNutrition(microGoalStorageKey(ownerId),parseMicroGoals);
  return {goals,supplements,microGoals};
}

export function HealthNutritionMacros({total,goals,calorieTarget,baseCalories,age,onSaveGoals,ready,dayTargets={}}:{
  total:NutritionValues;goals:MacroGoals;calorieTarget:number;baseCalories:number;age:number;
  onSaveGoals:(next:MacroGoals)=>boolean;ready:boolean;dayTargets?:Partial<Record<GramKey,number>>;
}) {
  const [fields,setFields]=useState<Record<GramKey,string>|null>(null);
  const [splitFields,setSplitFields]=useState<Record<GramKey,string>|null>(null);
  const [editMode,setEditMode]=useState<"grams"|"split"|null>(null);
  const [status,setStatus]=useState("");
  const mode=editMode??(goals.split?"split":"grams");
  const targets=resolveMacroGoals(goals,baseCalories);
  const draft=fields??{protein:String(targets.protein??""),carbs:String(targets.carbs??""),fat:String(targets.fat??"")};
  const splitDraft=splitFields??{protein:String(goals.split?.protein??""),carbs:String(goals.split?.carbs??""),fat:String(goals.split?.fat??"")};
  const split=parseMacroSplitFields(splitDraft);
  const splitTotal=split?macroSplitTotal(split):null;
  const allocation=allocateMacroCalories(baseCalories,split);
  const example=exampleMacroGoals(baseCalories,age);
  const grams:MacroGoals={};
  let validGrams=true;
  for(const key of macroGrams){
    if(!draft[key].trim())continue;
    const value=parseNutritionNumber(draft[key],1500);
    if(value===null||value<0.1)validGrams=false;
    else grams[key]=value;
  }
  return <section className="grid gap-2" aria-label="Makros im Überblick" data-bodyquest-macro-overview>
    <div className="grid grid-cols-2 gap-2">
      {macroNutrients.map(key=>{
        const target=key==="kcal"?calorieTarget:(dayTargets[key]??targets[key]);
        const diff=nutrientBalance(total[key],target);
        return <div key={key} className="grid min-w-0 gap-0.5 rounded-xl bg-white/5 px-2.5 py-2" data-bodyquest-nutrient={key}>
          <p className="break-words text-xs text-muted">{names[key]}</p>
          <p className="break-words text-lg font-bold tabular-nums">{print(key,total[key])}</p>
          {diff&&target!==undefined ? <>
            <p className="text-xs text-muted">Ziel {print(key,target)}</p>
            <p className="break-words text-xs font-semibold text-accent">{diff.kind==="met"?"Ziel erreicht":`${print(key,diff.grams)} ${diff.kind==="left"?"offen":"über Ziel"}`}</p>
          </> : <p className="text-xs text-muted">Kein Ziel gesetzt</p>}
        </div>;
      })}
    </div>
    {Object.keys(dayTargets).length>0&&<p className="text-xs text-muted">Für diesen Tag gelten teilweise eigene Makroziele. Hier bearbeitest du die regulären Ziele.</p>}
    <details className="rounded-xl border border-accent/20 p-2.5">
      <summary className="min-h-9 cursor-pointer py-1 text-sm font-semibold">Makroziele bearbeiten</summary>
      <form className="mt-2 grid gap-2" noValidate onSubmit={event=>{
        event.preventDefault();
        if(mode==="split"&&(!allocation||!split))return;
        if(mode==="grams"&&!validGrams){setStatus("Bitte gültige Grammwerte eingeben oder das Feld leer lassen.");return;}
        const update:MacroGoals=mode==="split"&&split?{split}:grams;
        if(onSaveGoals(update)){
          setFields(null);setSplitFields(null);setEditMode(null);setStatus("Makroziele gespeichert.");
        }else setStatus("Makroziele konnten nicht gespeichert werden.");
      }}>
        <div role="group" aria-label="Makroziele eingeben als" className="flex flex-wrap gap-1">
          <button type="button" className={`${mode==="split"?"btn-primary":"btn-ghost"} min-h-11 text-sm`} aria-pressed={mode==="split"} onClick={()=>{setEditMode("split");setStatus("");}}>Prozent</button>
          <button type="button" className={`${mode==="grams"?"btn-primary":"btn-ghost"} min-h-11 text-sm`} aria-pressed={mode==="grams"} onClick={()=>{setEditMode("grams");setStatus("");}}>Gramm</button>
        </div>
        {mode==="grams"?<>
          <p className="text-xs text-muted">Deine Tagesziele in Gramm. Leere Felder bleiben ohne Ziel.</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {macroGrams.map(key=><label key={key} className="grid min-w-0 gap-1 break-words text-xs">{names[key]} (g)
              <input maxLength={9} inputMode="decimal" className={field} value={draft[key]} onChange={event=>{setFields({...draft,[key]:event.target.value});setStatus("");}} />
            </label>)}
          </div>
          {validGrams&&Object.keys(grams).length>0&&<p className="text-xs text-accent" role="status">Aus den Grammzielen: ca. {print("kcal",macroCalorieEstimate(grams))}. Dein Kalorienziel bleibt unverändert.</p>}
        </>:<>
          <p className="text-xs text-muted">{baseCalories>0
            ?`Grundlage: dein Kalorienziel von ${print("kcal",baseCalories)} für die Makroverteilung. Verteile bis zu 100 %. Null oder leer bedeutet: kein Ziel für dieses Makro.`
            :"Lege zuerst dein Kalorienziel im Kaloriencoach fest. Dann werden deine Anteile in Gramm und Kalorien umgerechnet."}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {macroGrams.map(key=><label key={key} className="grid content-start min-w-0 gap-1 break-words text-xs">
              <span>{names[key]} (%)</span>
              <input aria-label={`${names[key]} (%)`} maxLength={6} inputMode="decimal" className={field} value={splitDraft[key]} onChange={event=>{setSplitFields({...splitDraft,[key]:event.target.value});setStatus("");}} />
              {allocation&&<span className="text-muted">{fmt(allocation.grams[key])} g · {print("kcal",allocation.energy[key])}</span>}
            </label>)}
          </div>
          <p className="text-xs text-accent" role="status" data-bodyquest-macro-allocation>
            {splitTotal===null?"Gib pro Makro 0 bis 100 % mit höchstens zwei Nachkommastellen ein."
              :splitTotal>100?`${percent(splitTotal)} %: Das sind ${percent(splitTotal-100)} Prozentpunkte zu viel. Bitte einen Anteil senken.`
              :allocation?`${percent(allocation.pct)} % verteilt · ${print("kcal",allocation.allocated)} · ${allocation.remaining>0?`${print("kcal",allocation.remaining)} noch unverplant`:"Kalorienziel vollständig aufgeteilt"}`
              :splitTotal===0?"Noch nichts verteilt.":"Noch kein Kalorienziel gesetzt."}
          </p>
        </>}
        {example&&<div className="grid gap-1">
          <button type="button" className="btn-ghost min-h-11 text-sm" disabled={!ready} onClick={()=>{
            setEditMode("split");
            setSplitFields({protein:String(exampleMacroSplit.protein),carbs:String(exampleMacroSplit.carbs),fat:String(exampleMacroSplit.fat)});
            setStatus("Beispiel geladen. Passe die Anteile an und speichere sie, wenn sie für dich passen.");
          }}>Beispiel aus Kalorienziel berechnen</button>
          <p className="text-xs text-muted">Rechenbeispiel für Erwachsene: 20 % Eiweiß, 50 % Kohlenhydrate, 30 % Fett. Kein persönlicher Bedarf.</p>
        </div>}
        <button type="submit" className="btn-primary min-h-11 text-sm" disabled={!ready||(mode==="split"&&!allocation)}>Makroziele speichern</button>
        <p className="text-xs text-muted">Nur auf diesem Gerät und für dein Konto gespeichert.</p>
        {status&&<p role="status" className="text-xs text-muted">{status}</p>}
      </form>
    </details>
  </section>;
}

export function HealthNutritionSupplements({entries,ready,onAdd,onRemove,initial,owner,date}:{
  owner:string;date:string;initial?:CatalogSupplement;
  entries:NutritionSupplement[];ready:boolean;onAdd:(entry:NutritionSupplement)=>boolean;onRemove:(id:string)=>boolean;
}) {
  const manual=useRef<HTMLDetailsElement>(null);
  const manualName=useRef<HTMLInputElement>(null);
  const [name,setName]=useState("");
  const [mode,setMode]=useState<SupplementMode>("grams");
  const [amount,setAmount]=useState("");
  const [label,setLabel]=useState(blank);
  const [status,setStatus]=useState("");
  const [microFields,setMicroFields]=useState<MicroFields>({});
  const enteredAmount=parseNutritionNumber(amount,mode==="grams"?5000:100);
  const labelMicros=parseManualMicros(microFields);
  const microValues=labelMicros&&enteredAmount ? scaleMicroAmounts(labelMicros,mode==="grams"?enteredAmount/100:enteredAmount) : {};
  const hasMicros=Object.keys(microValues).length>0;
  const hasMacroFields=macroNutrients.some(key=>label[key].trim());
  const preview=supplementNutrition(mode,amount,label);
  const hint=(x:NutritionValues,upper:readonly MacroKey[]=[])=>macroNutrients.map(k=>
    (k==="kcal"?"":names[k]+" ")+(upper.includes(k)?"≤ ":"")+x[k].toLocaleString("de-DE",{maximumFractionDigits:2})+" "+unit(k)).join(" · ");
  return <details className="rounded-xl border border-accent/20 p-2.5" data-bodyquest-food-supplements open={initial?true:undefined}>
    <summary className="min-h-9 cursor-pointer py-1 text-sm font-semibold">Supplement eintragen{entries.length?` · ${entries.length}`:""}</summary>
    <HealthRecentSupplements owner={owner} date={date} entries={entries} ready={ready} onAdd={onAdd}/>
    <HealthSupplementCatalog initial={initial} ready={ready&&entries.length<supplementLimit} onAdd={onAdd} onManual={(value,manualMode="grams")=>{
      setName(value.slice(0,100));setAmount("");setMode(manualMode);setLabel(blank());setMicroFields({});setStatus("");
      if(manual.current)manual.current.open=true;
      manualName.current?.focus();
    }}/>
    <details ref={manual} className="mt-3 rounded-lg border border-accent/20 p-2" data-bodyquest-supplement-manual>
      <summary className="min-h-9 cursor-pointer py-1 text-sm font-medium">Etikett manuell eingeben</summary>
      <form className="mt-2 grid gap-2" noValidate onSubmit={event=>{
      event.preventDefault();
      const n=parseNutritionNumber(amount,mode==="grams"?5000:100);
      if(!name.trim()||n===null||n===0||labelMicros===null||(hasMacroFields&&!preview)||(!preview&&!hasMicros)){
        setStatus("Bitte Name, Menge und mindestens einen Mikronährstoff oder alle vier Makrowerte angeben. Null ist ein gültiger Etikettwert.");return;
      }
      if(onAdd({id:crypto.randomUUID(),name:name.trim(),mode,amount:n,...(preview??zeros()),
        ...(preview?{}:{macroUnknown:true}),...(hasMicros?{micros:microValues}:{})})){
        setName("");setAmount("");setLabel(blank());setMicroFields({});setStatus("Supplement eingetragen. Tageswerte aktualisiert.");
      }else setStatus("Supplement konnte nicht gespeichert werden.");
    }}>
      <p className="text-xs text-muted">Nimm die Werte von deinem Etikett, z. B. für Whey, IsoClear oder einen Shake. Erfasst wird nur die getrunkene oder gegessene Menge. Milch oder Extras bitte separat eintragen.</p>
      <label className="grid gap-1 text-xs">Produktname
        <input ref={manualName} className={field} maxLength={100} value={name} onChange={event=>setName(event.target.value)} placeholder="z. B. IsoClear" />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="grid min-w-0 gap-1 text-xs">Werte vom Etikett
          <select aria-label="Werte vom Etikett" className={field} value={mode} onChange={event=>{setMode(event.target.value as SupplementMode);setAmount("");setLabel(blank());setMicroFields({});setStatus("");}}>
            <option value="grams">Pro 100 g</option><option value="portions">Pro Portion</option>
          </select>
        </label>
        <label className="grid min-w-0 gap-1 text-xs">{mode==="grams"?"Verwendete Gramm":"Verwendete Portionen"}
          <input className={field} inputMode="decimal" maxLength={9} value={amount} onChange={event=>setAmount(event.target.value)} />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {macroNutrients.map(key=><label key={key} className="grid min-w-0 gap-1 break-words text-xs">{names[key]} ({unit(key)})
          <input className={field} inputMode="decimal" maxLength={9} value={label[key]} onChange={event=>setLabel({...label,[key]:event.target.value})} />
        </label>)}
      </div>
      <ManualMicroFields values={microFields} onChange={setMicroFields}/>
      {preview&&<p className="text-xs text-accent" role="status">Für deine Menge: {hint(preview)}</p>}
      {hasMicros&&<MicroRows amounts={microValues}/>}
      <button type="submit" className="btn-primary min-h-11 text-sm" disabled={!ready||entries.length>=supplementLimit}>Zum Ernährungstagebuch hinzufügen</button>
      {status&&<p role="status" className="text-xs text-muted">{status}</p>}
      </form>
    </details>
    {entries.length>=supplementLimit&&<p className="mt-2 text-xs text-muted">Maximal {supplementLimit} Supplement-Einträge pro Tag.</p>}
    {entries.some(entry=>entry.macroUnknown||entry.macroUpper?.length)&&<p className="mt-2 text-xs text-muted">Nicht deklarierte Werte gehen nicht in die Makrosumme ein. Bei „kleiner als“ zählt die Obergrenze.</p>}
    {entries.length>0&&<ul className="mt-2 grid gap-2" aria-label="Eingetragene Supplements">
      {entries.map(entry=><li key={entry.id} className="flex items-start gap-2 rounded-lg bg-white/5 px-2 py-1.5">
        <div className="min-w-0 flex-1 break-words">
          <p className="text-sm font-semibold">{entry.name} · {entry.portionUnit?labelledPortion(entry.amount,entry.portionUnit):`${fmt(entry.amount)} ${entry.mode==="grams"?"g":entry.amount===1?"Portion":"Portionen"}`}</p>
          <p className="text-xs text-muted">{entry.macroUnknown?"Keine Kalorien oder Makros deklariert":hint(entry,entry.macroUpper)}</p>
          {entry.micros&&<details className="pt-1"><summary className="min-h-9 cursor-pointer py-1 text-xs">Deklarierte Mikronährstoffe</summary><MicroRows amounts={entry.micros}/></details>}
          {entry.creatineGrams!==undefined&&<p className="text-xs text-muted">Davon Kreatin: {entry.creatineGrams.toLocaleString("de-DE",{maximumFractionDigits:2})} g</p>}
        </div>
        <button type="button" className="btn-ghost grid min-h-11 min-w-11 place-items-center" aria-label={`${entry.name} aus Ernährung löschen`}
          onClick={()=>setStatus(onRemove(entry.id)?"Supplement entfernt.":"Supplement konnte nicht entfernt werden.")}><Trash2 size={16}/></button>
      </li>)}
    </ul>}
  </details>;
}
