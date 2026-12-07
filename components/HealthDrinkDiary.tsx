"use client";

import {useEffect,useMemo,useRef,useState} from "react";
import {HealthPortionMicroLabel,emptyPortionMicroDraft,type PortionMicroDraft} from "@/components/HealthPortionMicroLabel";
import {foodMicrosForPortion,mergePortionMicroLabel} from "@/lib/daily-micros.mjs";
import { drinkStorageKey,drinkLimit,brandedDrinkCount,drinkBrands,drinkGroups,drinkGroupNames,parseDrinkVolume,parseDrinkEntries,computeDrinkNutrition,searchDiaryDrinks,recentDrinkPortions,recentDrinkStorageKeys,type DrinkChoice,type DrinkEntry,type RecentDrinkPortion } from "@/lib/healthDrinks.mjs";
import {DrinkLabelExtras,HealthPublicProductSearch} from "@/components/HealthPublicProductSearch";
import type {PublicProduct} from "@/lib/public-product-search.mjs";
import type { NutritionValues } from "@/lib/health-macros.mjs";

const fields="field min-h-11 w-full min-w-0 text-sm";
const fmt=(n:number)=>new Intl.NumberFormat("de-DE",{maximumFractionDigits:2}).format(n);
const labels={kcal:"Kalorien (kcal)",protein:"Eiweiß (g)",carbs:"Kohlenhydrate (g)",fat:"Fett (g)"};
const keys=Object.keys(labels) as (keyof NutritionValues)[];
const describe=(n:NutritionValues,upper:readonly string[]=[])=>{
  const val=(key:keyof NutritionValues)=>(upper.includes(key)?"≤ ":"")+fmt(n[key]);
  return `${val("kcal")} kcal · Eiweiß ${val("protein")} g · KH ${val("carbs")} g · Fett ${val("fat")} g`;
};

function readRecent(current:DrinkEntry[],olderKeys:string[]){
  return recentDrinkPortions([current,...olderKeys.map(key=>{
    try{return JSON.parse(localStorage.getItem(key)??"null");}catch{return null;}
  })]);
}

export function useDrinkDiary(owner:string,date:string,includeRecent=false) {
  const key=drinkStorageKey(owner,date);
  const olderKeys=useMemo(()=>includeRecent?recentDrinkStorageKeys(owner,date).slice(1):[],[owner,date,includeRecent]);
  const [snapshot,setSnapshot]=useState<{key:string;entries:DrinkEntry[];recent:RecentDrinkPortion[];ready:boolean}|null>(null);
  useEffect(()=>{
    if(!key)return;
    const sync=()=>{
      try{
        const entries=parseDrinkEntries(JSON.parse(localStorage.getItem(key)??"null"));
        setSnapshot({key,entries,recent:includeRecent?readRecent(entries,olderKeys):[],ready:true});
      }catch{setSnapshot({key,entries:[],recent:[],ready:false});}
    };
    sync();
    const listener=(e:StorageEvent)=>{if(e.key===key||e.key===null||olderKeys.includes(e.key))sync();};
    window.addEventListener("storage",listener);
    return()=>window.removeEventListener("storage",listener);
  },[key,olderKeys,includeRecent]);
  function write(update:(entries:DrinkEntry[])=>DrinkEntry[]|null) {
    if(!key||snapshot?.key!==key||!snapshot.ready)return false;
    try{
      const latest=parseDrinkEntries(JSON.parse(localStorage.getItem(key)??"null"));
      const entries=update(latest);
      if(!entries)return false;
      localStorage.setItem(key,JSON.stringify(entries));
      setSnapshot({key,entries,recent:includeRecent?readRecent(entries,olderKeys):[],ready:true});
      return true;
    } catch {return false;}
  }
  const entries=snapshot?.key===key?snapshot.entries:[];
  const recent=snapshot?.key===key&&includeRecent?snapshot.recent:[];
  return {entries,recent,ready:snapshot?.key===key&&snapshot.ready,
    add:(record:Omit<DrinkEntry,"id">)=>write(list=>list.length<drinkLimit?[...list,{...record,id:crypto.randomUUID()}]:null),
    remove:(id:string)=>write(list=>list.filter(record=>record.id!==id)),
  };
}

export function HealthDrinkDiary({diary,initialProduct,initialManualName}:{diary:ReturnType<typeof useDrinkDiary>;initialProduct?:DrinkChoice;initialManualName?:string}) {
  const [kind,setKind]=useState<"catalog"|"label"|"unknown">(initialManualName?"label":"catalog");
  const [query,setQuery]=useState(initialProduct?.name??"");
  const [brand,setBrand]=useState("");
  const [group,setGroup]=useState("");
  const [limit,setLimit]=useState(30);
  const [choice,setChoice]=useState("");
  const [online,setOnline]=useState<DrinkChoice|null>(initialProduct??null);
  const volume=useRef<HTMLInputElement>(null);
  const nameInput=useRef<HTMLInputElement>(null);
  const pendingName=useRef(false);
  useEffect(()=>{
    if(kind==="label"&&pendingName.current){pendingName.current=false;nameInput.current?.focus();}
  },[kind]);
  const [ml,setMl]=useState("");
  const [grams,setGrams]=useState("");
  const [name,setName]=useState(initialManualName??"");
  const [label,setLabel]=useState<Partial<Record<keyof NutritionValues,string>>>({});
  const [status,setStatus]=useState("");
  const [repeatKey,setRepeatKey]=useState<string|null>(null);
  const repeatButtons=useRef(new Map<string,HTMLButtonElement>());
  const repeat=diary.recent.find(item=>item.recencyKey===repeatKey);
  const foods=useMemo(()=>searchDiaryDrinks(query,{brand,group}),[query,brand,group]);
  const selected:DrinkChoice|undefined=online??foods.find(food=>food.name===choice);
  const coreUpper=keys.filter(key=>selected?.upper?.includes(key));
  const sourceCode=online?.source?.href?.match(/^https:\/\/de\.openfoodfacts\.org\/produkt\/(\d{8,14})$/)?.[1];
  const preview=kind==="label"?computeDrinkNutrition("per100ml",ml,"",label)
    :selected&&kind==="catalog"?computeDrinkNutrition(selected.basis,ml,grams,selected):null;
  const validVolume=parseDrinkVolume(ml);
  const title=kind==="catalog"?selected?.name:name.trim();
  const [microDraft,setMicroDraft]=useState<{key:string;draft:PortionMicroDraft}|null>(null);
  const microKey=JSON.stringify([kind,title,validVolume,selected?.source?.href,kind==="catalog"&&selected?.basis==="per100g"?grams:null]);
  const microLabel=microDraft?.key===microKey?microDraft.draft:emptyPortionMicroDraft;
  const drinkReference=kind==="catalog"&&preview&&selected?.basis==="per100g"?foodMicrosForPortion(selected,parseDrinkVolume(grams)??undefined):{};
  const mergedMicros=mergePortionMicroLabel([drinkReference],microLabel.fields,microLabel.basis,validVolume);
  const canAdd=mergedMicros!==null&&diary.ready&&diary.entries.length<drinkLimit&&validVolume!==null&&!!title&&(kind==="unknown"||preview!==null);
  function applyOnline(result:PublicProduct){
    setGrams("");setChoice("");setLabel({});setMicroDraft(null);
    if(result.drink){
      setOnline(result.drink);
      setStatus("Online-Etikett übernommen. Gib die getrunkene Menge ein.");
      volume.current?.focus();
    }else{
      setOnline(null);setName(result.title);pendingName.current=true;setKind("label");
      setStatus("Produktname übernommen. Prüfe die Nährwerte auf deiner Packung.");
    }
  }
  function add(record:Omit<DrinkEntry,"id">){
    const ok=diary.add(record);
    setStatus(ok?"Getränk eingetragen. Trinkmenge und Tageswerte aktualisiert.":"Getränk konnte nicht gespeichert werden.");
    return ok;
  }
  return <section className="grid gap-3" aria-label="Getränketagebuch" data-bodyquest-drink-diary>
    <div className="flex flex-wrap gap-2" role="group" aria-label="Wasser schnell eintragen">
      {[150,250,500].map(volume=><button type="button" className="btn-ghost min-h-11" key={volume}
        aria-label={`+${volume} ml Wasser`} disabled={!diary.ready||diary.entries.length>=drinkLimit}
        onClick={()=>add({name:"Wasser",ml:volume,nutrition:{kcal:0,protein:0,carbs:0,fat:0}})}>+{volume} ml</button>)}
    </div>
    {diary.recent.length>0&&<details className="rounded-xl border border-accent/20 p-3" data-bodyquest-recent-drinks>
      <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Zuletzt getrunken</summary>
      <p className="pb-2 text-xs text-muted">Bis zu fünf Getränke aus den sieben Tagen bis zum gewählten Datum. Die zuletzt erfasste Portion wird unverändert übernommen.</p>
      <div className="grid gap-1">
        {diary.recent.map(item=><button type="button" className="btn-ghost min-h-11 min-w-0 break-words text-start text-sm"
          key={item.recencyKey} disabled={!diary.ready||diary.entries.length>=drinkLimit}
          ref={node=>{if(node)repeatButtons.current.set(item.recencyKey,node);else repeatButtons.current.delete(item.recencyKey);}}
          aria-pressed={repeatKey===item.recencyKey} onClick={()=>setRepeatKey(item.recencyKey)}>
          {item.name} · {fmt(item.ml)} ml
        </button>)}
      </div>
      {repeat&&<div className="mt-2 grid gap-2 rounded-lg bg-white/5 p-2.5">
        <p className="break-words text-sm font-semibold">{repeat.name} · {fmt(repeat.ml)} ml</p>
        <p className="text-xs text-muted">{repeat.nutrition?describe(repeat.nutrition,repeat.upper):"Kalorien und Makros nicht erfasst."}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary min-h-11 text-xs" disabled={!diary.ready||diary.entries.length>=drinkLimit} onClick={()=>{
            const {name,ml,nutrition,upper,sourceCode,micros}=repeat;
            if(add({name,ml,nutrition,...(upper?{upper}:{}),...(sourceCode?{sourceCode}:{}),...(micros?{micros}:{})})){
              repeatButtons.current.get(repeat.recencyKey)?.focus();
              setRepeatKey(null);
            }
          }}>Dieselbe Portion eintragen</button>
          <button type="button" className="btn-ghost min-h-11 text-xs" onClick={()=>{repeatButtons.current.get(repeat.recencyKey)?.focus();setRepeatKey(null);}}>Abbrechen</button>
        </div>
      </div>}
    </details>}
    <details open={initialProduct||initialManualName?true:undefined} className="rounded-xl border border-accent/20 p-3">
      <summary className="min-h-9 cursor-pointer py-1 text-sm font-semibold">Anderes Getränk eintragen</summary>
      <form className="mt-2 grid min-w-0 gap-2" onSubmit={event=>{
        event.preventDefault();
        if(!canAdd||validVolume===null||!title)return;
        const micros=mergedMicros?.[0]??{};
        if(add({name:title,ml:validVolume,nutrition:preview,...(Object.keys(micros).length?{micros}:{}),...(kind==="catalog"&&coreUpper.length?{upper:coreUpper}:{}),...(kind==="catalog"&&sourceCode?{sourceCode}:{})})){setMl("");setGrams("");setMicroDraft(null);}
      }}>
        <label className="grid gap-1 text-xs">Nährwerte
          <select aria-label="Nährwerte" className={fields} value={kind} onChange={event=>{setKind(event.target.value as typeof kind);setOnline(null);}}>
            <option value="catalog">Im Getränkekatalog suchen</option>
            <option value="label">Etikett: Nährwerte pro 100 ml</option>
            <option value="unknown">Trinkmenge ohne Kalorien- und Makroangaben</option>
          </select>
        </label>
        {kind==="catalog"?<>
          <label className="grid gap-1 text-xs">Getränk suchen
            <input className={fields} type="search" value={query} maxLength={100} placeholder="z. B. Cola, Haferdrink oder Ayran"
              onChange={event=>{setQuery(event.target.value);setChoice("");setOnline(null);setGrams("");setLimit(30);}} />
          </label>
          <details className="rounded-lg border border-accent/20 p-2.5">
            <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Marke oder Getränkeart auswählen{brand||group?" · gefiltert":""}</summary>
            <div className="grid gap-2 min-[365px]:grid-cols-2">
              <select aria-label="Getränkemarke" className={fields} value={brand} onChange={event=>{setBrand(event.target.value);setChoice("");setOnline(null);setGrams("");setLimit(30);}}>
                <option value="">Alle Marken</option>{drinkBrands.map(item=><option key={item}>{item}</option>)}
              </select>
              <select aria-label="Getränkeart" className={fields} value={group} onChange={event=>{setGroup(event.target.value);setChoice("");setOnline(null);setGrams("");setLimit(30);}}>
                <option value="">Alle Getränkearten</option>{drinkGroups.map(item=><option key={item} value={item}>{drinkGroupNames[item]??item}</option>)}
              </select>
            </div>
          </details>
          <p className="text-xs text-muted">{brandedDrinkCount} Markengetränke mit geprüften Packungsangaben im lokalen Katalog</p>
          {foods.length>0&&<label className="grid gap-1 text-xs">Getränk auswählen
            <select aria-label="Getränk auswählen" className={fields} value={choice} onChange={event=>{setChoice(event.target.value);setOnline(null);setGrams("");}}>
              <option value="">Bitte auswählen</option>
              {foods.slice(0,limit).map(food=><option key={food.name}>{food.name}</option>)}
            </select>
          </label>}
          {foods.length>limit&&<button type="button" className="btn-ghost min-h-11 text-xs" onClick={()=>setLimit(n=>n+30)}>Weitere lokale Treffer ({foods.length-limit})</button>}
          {!foods.length&&(query.trim().length>=2||brand||group)&&!online&&<p className="text-xs text-muted">Kein lokaler Treffer. Online suchen oder Etikett eintragen.</p>}
          <HealthPublicProductSearch scope="drinks" query={query} onUse={applyOnline}/>
          {online&&<p className="text-sm font-semibold">Übernommen: {online.name}</p>}
        </>:<label className="grid gap-1 text-xs">Getränkename
          <input ref={nameInput} className={fields} value={name} maxLength={120} onChange={event=>setName(event.target.value)} />
        </label>}
        <label className="grid gap-1 text-xs">Getrunkene Menge (ml)
          <input ref={volume} className={fields} inputMode="decimal" maxLength={8} value={ml} onChange={event=>setMl(event.target.value)} />
        </label>
        {selected?.basis==="per100g"&&kind==="catalog"&&<>
          <p className="text-xs text-muted">Dieser Katalogwert gilt pro 100 g. Gib für die Nährwerte zusätzlich das Gewicht der getrunkenen Menge ein. Aus ml allein wird kein Gewicht geschätzt.</p>
          <label className="grid gap-1 text-xs">Gewicht der Portion (g)
            <input className={fields} inputMode="decimal" maxLength={8} value={grams} onChange={event=>setGrams(event.target.value)} />
          </label>
        </>}
        {kind==="catalog"&&selected?.source&&<a href={selected.source.href} target="_blank" rel="noreferrer" className="text-xs text-accent underline">{selected.source.label}{selected.source.code?` (${selected.source.code})`:""}</a>}
        {kind==="label"&&<div className="grid grid-cols-2 gap-2">
          {keys.map(key=><label key={key} className="grid min-w-0 gap-1 text-xs">{labels[key]} pro 100 ml
            <input className={fields} inputMode="decimal" maxLength={8} value={label[key]??""} onChange={event=>setLabel({...label,[key]:event.target.value})} />
          </label>)}
          <p className="col-span-2 text-xs text-muted">Alle vier Etikettwerte eintragen; ausdrücklich deklarierte Nullwerte sind erlaubt.</p>
        </div>}
        {preview&&<p className="text-xs text-accent">Für deine Portion: {describe(preview,kind==="catalog"?coreUpper:[])}</p>}
        {kind==="catalog"&&selected&&Object.keys(selected.extra??{}).length>0&&<details className="rounded-lg border border-accent/20 p-2.5">
          <summary className="min-h-11 cursor-pointer py-2 text-xs font-semibold">Zucker, Salz und weitere Etikettwerte</summary>
          <p className="text-xs text-muted">{preview?"Für deine Portion:":selected.basis==="per100g"?"Je 100 g:":"Je 100 ml:"}</p>
          <DrinkLabelExtras extra={selected.extra} upper={selected.upper} factor={preview?(selected.basis==="per100g"?Number(grams.replace(",","."))/100:Number(ml.replace(",","."))/100):1}/>
        </details>}
        {kind==="catalog"&&coreUpper.length>0&&<p className="text-xs text-muted">≤ bedeutet: Für Tageswerte wird die Obergrenze des Etiketts verwendet.</p>}
        {!!title&&validVolume!==null&&<HealthPortionMicroLabel key={microKey} draft={microLabel} quantity={validVolume} unit="ml" valid={mergedMicros!==null}
          onChange={draft=>setMicroDraft({key:microKey,draft})}/>}
        <button type="submit" className="btn-primary min-h-11" disabled={!canAdd}>Getränk hinzufügen</button>
      </form>
    </details>
    {status&&<p className="text-xs text-muted" role="status">{status}</p>}
    {!diary.ready&&<p className="text-xs text-muted">Getränketagebuch ist noch nicht verfügbar.</p>}
    {diary.entries.length>=drinkLimit&&<p className="text-xs text-muted">Maximal {drinkLimit} Getränke pro Tag.</p>}
    {diary.entries.length>0&&<details className="rounded-xl border border-accent/20 p-3">
      <summary className="min-h-9 cursor-pointer py-1 text-sm font-semibold">Getränke am gewählten Tag ({diary.entries.length})</summary>
      <ul className="mt-2 grid min-w-0 gap-2">
        {[...diary.entries].reverse().map(record=><li key={record.id} className="flex min-w-0 items-center gap-2 rounded-lg bg-white/5 p-2">
          <div className="min-w-0 flex-1 break-words"><p className="text-sm font-semibold">{record.name} · {fmt(record.ml)} ml</p>
            <p className="text-xs text-muted">{record.nutrition?describe(record.nutrition,record.upper):"Kalorien und Makros nicht erfasst"}</p>
            {record.sourceCode&&<a href={`https://de.openfoodfacts.org/produkt/${record.sourceCode}`} target="_blank" rel="noreferrer" className="text-xs text-accent underline">Open Food Facts · Quelle</a>}
          </div>
          <button type="button" className="btn-ghost min-h-11 px-2 text-xs" aria-label={`${record.name} aus Getränketagebuch entfernen`}
            onClick={()=>setStatus(diary.remove(record.id)?"Getränk entfernt.":"Getränk konnte nicht entfernt werden.")}>Entfernen</button>
        </li>)}
      </ul>
    </details>}
  </section>;
}
