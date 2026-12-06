"use client";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import {
  exampleMacroGoals, macroGrams, macroNutrients, nutrientBalance, nutritionStorageKey, parseMacroGoals,
  parseNutritionNumber, parseSupplementLabels, parseSupplements, rememberSupplementLabel, supplementLimit, supplementNutrition,
  type GramKey, type MacroGoals, type MacroKey, type NutritionSupplement, type NutritionValues, type SupplementMode,
} from "@/lib/health-macros.mjs";

const names:Record<MacroKey,string>={kcal:"Kalorien",protein:"Eiweiß",carbs:"Kohlenhydrate",fat:"Fett"};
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
  function write(update:(last:T)=>T|null) {
    if(!key||snapshot?.key!==key||!snapshot?.ok)return false;
    try{
      const latest=parse(JSON.parse(localStorage.getItem(key)??"null"));
      const value=update(latest);
      if(value===null)return false;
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
  return {goals,supplements};
}

export function HealthNutritionMacros({total,goals,calorieTarget,baseCalories,age,onSaveGoals,ready}:{
  total:NutritionValues;goals:MacroGoals;calorieTarget:number;baseCalories:number;age:number;
  onSaveGoals:(next:MacroGoals)=>boolean;ready:boolean;
}) {
  const [fields,setFields]=useState<Record<GramKey,string>|null>(null);
  const [status,setStatus]=useState("");
  const draft=fields??{protein:String(goals.protein??""),carbs:String(goals.carbs??""),fat:String(goals.fat??"")};
  const example=exampleMacroGoals(baseCalories,age);
  return <section className="grid gap-2" aria-label="Makros im Überblick" data-bodyquest-macro-overview>
    <div className="grid grid-cols-2 gap-2">
      {macroNutrients.map(key=>{
        const target=key==="kcal"?calorieTarget:goals[key];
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
    <details className="rounded-xl border border-accent/20 p-2.5">
      <summary className="min-h-9 cursor-pointer py-1 text-sm font-semibold">Makroziele bearbeiten</summary>
      <form className="mt-2 grid gap-2" noValidate onSubmit={event=>{
        event.preventDefault();
        const update:MacroGoals={};
        for(const key of macroGrams){
          if(!draft[key].trim())continue;
          const n=parseNutritionNumber(draft[key],1500);
          if(n===null||n<0.1){setStatus("Bitte gültige Grammwerte eingeben oder das Feld leer lassen.");return;}
          update[key]=n;
        }
        if(onSaveGoals(update)){setFields(null);setStatus("Makroziele gespeichert.");}
        else setStatus("Makroziele konnten nicht gespeichert werden.");
      }}>
        <p className="text-xs text-muted">Deine Tagesziele in Gramm. Leere Felder bleiben ohne Ziel. Nur auf diesem Gerät und für dein Konto gespeichert.</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {macroGrams.map(key=><label key={key} className="grid min-w-0 gap-1 break-words text-xs">{names[key]} (g)
            <input maxLength={9} inputMode="decimal" className={field} value={draft[key]} onChange={event=>{setFields({...draft,[key]:event.target.value});setStatus("");}} />
          </label>)}
        </div>
        {example&&<div className="grid gap-1">
          <button type="button" className="btn-ghost min-h-11 text-sm" disabled={!ready} onClick={()=>{
            setFields({protein:String(example.protein),carbs:String(example.carbs),fat:String(example.fat)});
            setStatus("Beispiel berechnet. Anpassen und speichern, wenn es für dich passt.");
          }}>Beispiel aus Kalorienziel berechnen</button>
          <p className="text-xs text-muted">Beispiel für Erwachsene: 20 % Eiweiß, 50 % Kohlenhydrate, 30 % Fett. Kein persönlicher Bedarf. Du kannst alle Werte anpassen.</p>
        </div>}
        <button type="submit" className="btn-primary min-h-11 text-sm" disabled={!ready}>Makroziele speichern</button>
        {status&&<p role="status" className="text-xs text-muted">{status}</p>}
      </form>
    </details>
  </section>;
}

export function HealthNutritionSupplements({ownerId,entries,ready,onAdd,onRemove}:{
  ownerId:string;
  entries:NutritionSupplement[];ready:boolean;onAdd:(entry:NutritionSupplement)=>boolean;onRemove:(id:string)=>boolean;
}) {
  const saved=useLocalNutrition(nutritionStorageKey(ownerId,"supplement-labels"),parseSupplementLabels);
  const [picked,setPicked]=useState("");
  const [remember,setRemember]=useState(false);
  const selected=saved.value.find(row=>row.id===picked);
  const [name,setName]=useState("");
  const [mode,setMode]=useState<SupplementMode>("grams");
  const [amount,setAmount]=useState("");
  const [label,setLabel]=useState(blank);
  const [status,setStatus]=useState("");
  const preview=supplementNutrition(mode,amount,label);
  const hint=(x:NutritionValues)=>macroNutrients.map(k=>k==="kcal"?print(k,x[k]):names[k]+" "+print(k,x[k])).join(" · ");
  return <details className="rounded-xl border border-accent/20 p-2.5" data-bodyquest-food-supplements>
    <summary className="min-h-9 cursor-pointer py-1 text-sm font-semibold">Supplement eintragen{entries.length?` · ${entries.length}`:""}</summary>
    <form className="mt-2 grid gap-2" noValidate onSubmit={event=>{
      event.preventDefault();
      const n=parseNutritionNumber(amount,mode==="grams"?5000:100);
      if(!preview||!name.trim()||n===null||n===0){setStatus("Bitte Produktname, Menge und alle Etikettwerte eingeben. Null ist ein gültiger Etikettwert.");return;}
      if(onAdd({id:crypto.randomUUID(),name:name.trim(),mode,amount:n,...preview})){
        let message="Supplement eingetragen. Tageswerte aktualisiert.";
        if(remember){
          const ok=saved.write(last=>rememberSupplementLabel(last,{name,mode,label}));
          message+=ok?" Etikett gemerkt.":" Etikett konnte nicht gemerkt werden.";
        }
        setName("");setAmount("");setLabel(blank());setRemember(false);setPicked("");setStatus(message);
      }else setStatus("Supplement konnte nicht gespeichert werden.");
    }}>
      <p className="text-xs text-muted">Nimm die Werte von deinem Etikett, z. B. für Whey, IsoClear oder einen Shake. Erfasst wird nur die getrunkene oder gegessene Menge. Milch oder Extras bitte separat eintragen.</p>
      {saved.value.length>0&&<div className="grid gap-1.5 rounded-lg bg-white/5 px-2 py-1.5">
        <label className="grid min-w-0 gap-1 text-xs">Gemerktes Etikett
          <select className={field} value={selected?.id??""} onChange={event=>setPicked(event.target.value)}>
            <option value="">Produkt wählen</option>
            {saved.value.map(row=><option key={row.id} value={row.id}>{row.name} · {row.mode==="grams"?"pro 100 g":"pro Portion"}</option>)}
          </select>
        </label>
        {selected&&<div className="flex flex-wrap gap-1.5">
          <button type="button" className="btn-ghost min-h-11 text-xs" onClick={()=>{
            setName(selected.name);setMode(selected.mode);setLabel(selected.label);setAmount("");setRemember(false);
            setStatus("Etikett übernommen. Bitte die verwendete Menge eingeben.");
          }}>Etikett übernehmen</button>
          <button type="button" className="btn-ghost min-h-11 text-xs" onClick={()=>{
            const ok=saved.write(last=>last.filter(row=>row.id!==selected.id));
            if(ok)setPicked("");
            setStatus(ok?"Gemerktes Etikett entfernt. Bisherige Einträge bleiben unverändert.":"Etikett konnte nicht entfernt werden.");
          }}>Nicht mehr merken</button>
        </div>}
      </div>}
      <label className="grid gap-1 text-xs">Produktname
        <input className={field} maxLength={100} value={name} onChange={event=>setName(event.target.value)} placeholder="z. B. IsoClear" />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="grid min-w-0 gap-1 text-xs">Werte vom Etikett
          <select className={field} value={mode} onChange={event=>{setMode(event.target.value as SupplementMode);setAmount("");setLabel(blank());setStatus("");}}>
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
      {saved.ready&&<label className="flex min-h-11 items-center gap-2 text-xs">
        <input type="checkbox" className="h-4 w-4 shrink-0" checked={remember} onChange={event=>setRemember(event.target.checked)} />
        Etikett auf diesem Gerät merken (bis zu 12)
      </label>}
      {preview&&<p className="text-xs text-accent" role="status">Für deine Menge: {hint(preview)}</p>}
      <button type="submit" className="btn-primary min-h-11 text-sm" disabled={!ready||entries.length>=supplementLimit}>Zum Ernährungstagebuch hinzufügen</button>
      {entries.length>=supplementLimit&&<p className="text-xs text-muted">Maximal {supplementLimit} Supplement-Einträge pro Tag.</p>}
      {status&&<p role="status" className="text-xs text-muted">{status}</p>}
    </form>
    {entries.length>0&&<ul className="mt-2 grid gap-2" aria-label="Eingetragene Supplements">
      {entries.map(entry=><li key={entry.id} className="flex items-start gap-2 rounded-lg bg-white/5 px-2 py-1.5">
        <div className="min-w-0 flex-1 break-words">
          <p className="text-sm font-semibold">{entry.name} · {fmt(entry.amount)} {entry.mode==="grams"?"g":entry.amount===1?"Portion":"Portionen"}</p>
          <p className="text-xs text-muted">{hint(entry)}</p>
        </div>
        <button type="button" className="btn-ghost grid min-h-11 min-w-11 place-items-center" aria-label={`${entry.name} aus Ernährung löschen`}
          onClick={()=>setStatus(onRemove(entry.id)?"Supplement entfernt.":"Supplement konnte nicht entfernt werden.")}><Trash2 size={16}/></button>
      </li>)}
    </ul>}
  </details>;
}
