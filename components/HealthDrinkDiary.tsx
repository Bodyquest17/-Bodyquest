"use client";

import {useEffect,useMemo,useRef,useState} from "react";
import { drinkStorageKey,drinkLimit,brandedDrinkCount,drinkBrands,drinkGroups,drinkGroupNames,parseDrinkVolume,parseDrinkEntries,computeDrinkNutrition,searchDiaryDrinks,type DrinkChoice,type DrinkEntry } from "@/lib/healthDrinks.mjs";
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

export function useDrinkDiary(owner:string,date:string) {
  const key=drinkStorageKey(owner,date);
  const [snapshot,setSnapshot]=useState<{key:string;entries:DrinkEntry[];ready:boolean}|null>(null);
  useEffect(()=>{
    if(!key)return;
    const sync=()=>{
      try{setSnapshot({key,entries:parseDrinkEntries(JSON.parse(localStorage.getItem(key)??"null")),ready:true});}
      catch{setSnapshot({key,entries:[],ready:false});}
    };
    sync();
    const listener=(e:StorageEvent)=>{if(e.key===key||e.key===null)sync();};
    window.addEventListener("storage",listener);
    return()=>window.removeEventListener("storage",listener);
  },[key]);
  function write(update:(entries:DrinkEntry[])=>DrinkEntry[]|null) {
    if(!key||snapshot?.key!==key||!snapshot.ready)return false;
    try{
      const latest=parseDrinkEntries(JSON.parse(localStorage.getItem(key)??"null"));
      const entries=update(latest);
      if(!entries)return false;
      localStorage.setItem(key,JSON.stringify(entries));
      setSnapshot({key,entries,ready:true});
      return true;
    } catch {return false;}
  }
  const entries=snapshot?.key===key?snapshot.entries:[];
  return {entries,ready:snapshot?.key===key&&snapshot.ready,
    add:(record:Omit<DrinkEntry,"id">)=>write(list=>list.length<drinkLimit?[...list,{...record,id:crypto.randomUUID()}]:null),
    remove:(id:string)=>write(list=>list.filter(record=>record.id!==id)),
  };
}

export function HealthDrinkDiary({diary,initialProduct}:{diary:ReturnType<typeof useDrinkDiary>;initialProduct?:DrinkChoice}) {
  const [kind,setKind]=useState<"catalog"|"label"|"unknown">("catalog");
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
  const [name,setName]=useState("");
  const [label,setLabel]=useState<Partial<Record<keyof NutritionValues,string>>>({});
  const [status,setStatus]=useState("");
  const foods=useMemo(()=>searchDiaryDrinks(query,{brand,group}),[query,brand,group]);
  const selected:DrinkChoice|undefined=online??foods.find(food=>food.name===choice);
  const coreUpper=keys.filter(key=>selected?.upper?.includes(key));
  const sourceCode=online?.source?.href?.match(/^https:\/\/de\.openfoodfacts\.org\/produkt\/(\d{8,14})$/)?.[1];
  const preview=kind==="label"?computeDrinkNutrition("per100ml",ml,"",label)
    :selected&&kind==="catalog"?computeDrinkNutrition(selected.basis,ml,grams,selected):null;
  const validVolume=parseDrinkVolume(ml);
  const title=kind==="catalog"?selected?.name:name.trim();
  const canAdd=diary.ready&&diary.entries.length<drinkLimit&&validVolume!==null&&!!title&&(kind==="unknown"||preview!==null);
  function applyOnline(result:PublicProduct){
    setGrams("");setChoice("");setLabel({});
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
    <details open={initialProduct?true:undefined} className="rounded-xl border border-accent/20 p-3">
      <summary className="min-h-9 cursor-pointer py-1 text-sm font-semibold">Anderes Getränk eintragen</summary>
      <form className="mt-2 grid min-w-0 gap-2" onSubmit={event=>{
        event.preventDefault();
        if(!canAdd||validVolume===null||!title)return;
        if(add({name:title,ml:validVolume,nutrition:preview,...(kind==="catalog"&&coreUpper.length?{upper:coreUpper}:{}),...(kind==="catalog"&&sourceCode?{sourceCode}:{})})){setMl("");setGrams("");}
      }}>
        <label className="grid gap-1 text-xs">Nährwerte
          <select aria-label="Nährwerte" className={fields} value={kind} onChange={event=>{setKind(event.target.value as typeof kind);setOnline(null);}}>
            <option value="catalog">Im Getränkekatalog suchen</option>
            <option value="label">Etikett: Nährwerte pro 100 ml</option>
            <option value="unknown">Nur Trinkmenge, Nährwerte unbekannt</option>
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
          <p className="text-xs text-muted">{brandedDrinkCount} Markengetränke mit Herstelleretikett im lokalen Katalog</p>
          {foods.length>0&&<label className="grid gap-1 text-xs">Getränk auswählen
            <select aria-label="Getränk auswählen" className={fields} value={choice} onChange={event=>{setChoice(event.target.value);setOnline(null);setGrams("");}}>
              <option value="">Bitte auswählen</option>
              {foods.slice(0,limit).map(food=><option key={food.name}>{food.name}</option>)}
            </select>
          </label>}
          {foods.length>limit&&<button type="button" className="btn-ghost min-h-11 text-xs" onClick={()=>setLimit(n=>n+30)}>Weitere lokale Treffer ({foods.length-limit})</button>}
          {!foods.length&&(query.trim().length>=2||brand||group)&&!online&&<p className="text-xs text-muted">Kein lokaler Treffer. Online suchen oder Etikett eintragen.</p>}
          {query.trim().length>=2&&<HealthPublicProductSearch scope="drinks" query={query} onUse={applyOnline}/>}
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
            <p className="text-xs text-muted">{record.nutrition?describe(record.nutrition,record.upper):"Nährwerte nicht erfasst"}</p>
            {record.sourceCode&&<a href={`https://de.openfoodfacts.org/produkt/${record.sourceCode}`} target="_blank" rel="noreferrer" className="text-xs text-accent underline">Open Food Facts · Quelle</a>}
          </div>
          <button type="button" className="btn-ghost min-h-11 px-2 text-xs" aria-label={`${record.name} aus Getränketagebuch entfernen`}
            onClick={()=>setStatus(diary.remove(record.id)?"Getränk entfernt.":"Getränk konnte nicht entfernt werden.")}>Entfernen</button>
        </li>)}
      </ul>
    </details>}
  </section>;
}
