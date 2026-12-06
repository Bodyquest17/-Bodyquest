"use client";
import {useState} from "react";
import {macroNutrients,zeros,type MacroKey,type NutritionSupplement,type SupplementMode} from "@/lib/health-macros.mjs";
import {catalogSupplementDose,catalogSupplementName,catalogSupplementNutrition,searchSupplements,supplementCatalog,supplementCatalogDate,type CatalogSupplement} from "@/lib/supplement-catalog.mjs";

import {HealthPublicProductSearch} from "@/components/HealthPublicProductSearch";
import {labelledPortion,MicroRows,portionWords} from "@/components/HealthSupplementMicros";

const brands=[...new Set(supplementCatalog.map(row=>row.brand))].sort((a,b)=>a.localeCompare(b,"de"));
const fields="field min-h-11 w-full min-w-0 text-sm";
const fmt=(n:number)=>n.toLocaleString("de-DE",{maximumFractionDigits:2});
const names:Record<MacroKey,string>={kcal:"",protein:"Eiweiß ",carbs:"Kohlenhydrate ",fat:"Fett "};

export function HealthSupplementCatalog({ready,onAdd,onManual,initial}:{initial?:CatalogSupplement;ready:boolean;onAdd:(entry:NutritionSupplement)=>boolean;onManual:(name:string,mode?:SupplementMode)=>void}){
  const [query,setQuery]=useState(initial?.product??"");
  const [family,setFamily]=useState("");
  const [variant,setVariant]=useState(initial?.id??"");
  const [status,setStatus]=useState("");
  const [limit,setLimit]=useState(8);
  const [brand,setBrand]=useState(initial?.brand??"");
  const [kind,setKind]=useState<""|CatalogSupplement["kind"]>("");
  const groups=searchSupplements(query,{brand,kind:kind||undefined});
  const reset=()=>{setFamily("");setVariant("");setStatus("");setLimit(8);};
  const group=groups.find(g=>g.id===family)??(variant?groups.find(g=>g.variants.some(item=>item.id===variant)):null)??(groups.length===1?groups[0]:null);
  const selected=group?.variants.find(v=>v.id===variant)??(group?.matches.length===1?group.matches[0]:null);
  return <section className="mt-2 grid min-w-0 gap-2" aria-label="Supplement-Suche" data-bodyquest-supplement-catalog>
    <label className="grid gap-1 text-xs font-semibold">Supplement suchen
      <input type="search" autoComplete="off" maxLength={100} className={fields} placeholder="z. B. Magnesium, Vitamin D3, Isoclear"
        value={query} onChange={event=>{setQuery(event.target.value);reset();}} />
    </label>
    <details className="rounded-lg border border-accent/20 p-2.5">
      <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Marke oder Produktart auswählen{brand||kind?" · gefiltert":""}</summary>
      <div className="grid gap-2 min-[365px]:grid-cols-2">
        <label className="grid min-w-0 gap-1 text-xs">Marke
          <select aria-label="Supplement-Marke" className={fields} value={brand} onChange={event=>{setBrand(event.target.value);reset();}}>
            <option value="">Alle Marken</option>{brands.map(item=><option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="grid min-w-0 gap-1 text-xs">Produktart
          <select aria-label="Supplement-Produktart" className={fields} value={kind} onChange={event=>{setKind(event.target.value as typeof kind);reset();}}>
            <option value="">Alle Arten</option><option value="micronutrients">Vitamine, Mineralstoffe & mehr</option><option value="protein">Proteinpulver</option><option value="creatine">Kreatin</option>
          </select>
        </label>
      </div>
    </details>
    <p className="text-xs text-muted">{supplementCatalog.length} Varianten · {brands.length} Marken im lokalen Katalog</p>
    {!group&&groups.length>0&&<div className="grid gap-1" aria-label="Passende Produkte">
      {groups.slice(0,limit).map(g=><button type="button" className="btn-ghost min-h-11 break-words text-start text-sm"
        key={g.id} onClick={()=>{setFamily(g.id);setVariant("");setStatus("");}}>{g.title} <span className="text-xs text-muted">· {g.matches.length} Varianten</span></button>)}
      {groups.length>limit&&<button type="button" className="btn-ghost min-h-11 text-xs" onClick={()=>setLimit(n=>n+8)}>Weitere Treffer anzeigen ({groups.length-limit})</button>}
    </div>}
    {!group&&!groups.length&&(query.trim()||brand||kind)&&<p role="status" className="text-xs text-muted">Kein Treffer. Suche nach Produkt, Marke oder Nährstoff oder trage das Etikett manuell ein.</p>}
    {group&&<div className="grid min-w-0 gap-2 rounded-lg bg-white/5 p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <p className="font-semibold">{group.title}</p>
        {groups.length>1&&<button type="button" className="btn-ghost min-h-11 text-xs" onClick={()=>{setFamily("");setVariant("");setStatus("");}}>Andere Treffer</button>}
      </div>
      {(group.variants.length>1||!selected)&&<label className="grid min-w-0 gap-1 text-xs">Geschmack oder Packung
        <select aria-label="Geschmack oder Packung" className={fields} value={selected?.id??""} onChange={event=>{setVariant(event.target.value);setStatus("");}}>
          <option value="" disabled>Variante auswählen</option>
          {group.matches.map(row=><option key={row.id} value={row.id}>{row.flavor}{!row.per100&&!row.active&&!row.dose?" · manuell":""}</option>)}
          {group.matches.length<group.variants.length&&<optgroup label="Weitere Geschmacksrichtungen">
            {group.variants.filter(row=>!group.matches.includes(row)).map(row=><option key={row.id} value={row.id}>{row.flavor}{!row.per100&&!row.active&&!row.dose?" · manuell":""}</option>)}
          </optgroup>}
        </select>
      </label>}
      {selected&&<CatalogAmount key={selected.id} item={selected} ready={ready} onManual={onManual} onAdd={entry=>{
        const ok=onAdd(entry);
        setStatus(ok?"Supplement eingetragen. Tageswerte aktualisiert.":"Supplement konnte nicht gespeichert werden.");
        return ok;
      }}/>}
    </div>}
    {query.trim().length>=2&&<HealthPublicProductSearch scope="supplements" query={query} onUse={item=>onManual(item.title,"portions")}/>}
    {status&&<p role="status" className="text-xs text-muted">{status}</p>}
  </section>;
}

function PowderAmount({item,ready,onManual,onAdd}:{item:CatalogSupplement;ready:boolean;onManual:(name:string,mode?:SupplementMode)=>void;onAdd:(entry:NutritionSupplement)=>boolean}){
  const [unit,setUnit]=useState<"grams"|"scoops">("grams");
  const [amount,setAmount]=useState("");
  const [scoop,setScoop]=useState(item.scoop?String(item.scoop):"");
  const preview=catalogSupplementNutrition(item,unit,amount,scoop);
  const name=catalogSupplementName(item);
  return <div className="grid min-w-0 gap-2">
    {(!item.per100&&!item.active)?<p className="text-xs text-muted">Für diese Variante fehlen eindeutige Nährwerte. Hier zählt nur das Etikett deiner Packung.</p>:<form className="grid min-w-0 gap-2" onSubmit={event=>{
      event.preventDefault();
      if(!ready||!preview)return;
      if(onAdd({id:crypto.randomUUID(),name,mode:"grams",amount:preview.grams,...preview.macros,
        ...(preview.active===undefined?{}:{creatineGrams:preview.active}),
        ...(preview.unknown?{macroUnknown:true}:{}),
        ...(preview.upper.length?{macroUpper:preview.upper}:{})}))setAmount("");
    }}>
      <div className="grid grid-cols-2 gap-2">
        <label className="grid min-w-0 gap-1 text-xs">Einheit
          <select aria-label="Einheit" className={fields} value={unit} onChange={event=>{setUnit(event.target.value as "grams"|"scoops");setAmount("");}}>
            <option value="grams">Gramm</option><option value="scoops">Scoops</option>
          </select>
        </label>
        <label className="grid min-w-0 gap-1 text-xs">{unit==="grams"?"Verwendete Gramm":"Anzahl Scoops"}
          <input className={fields} autoComplete="off" inputMode="decimal" maxLength={9} value={amount} onChange={event=>setAmount(event.target.value)} />
        </label>
      </div>
      {unit==="scoops"&&<label className="grid max-w-full gap-1 text-xs">Gramm pro Scoop
        <input className={fields} autoComplete="off" inputMode="decimal" maxLength={7} value={scoop} onChange={event=>setScoop(event.target.value)} />
      </label>}
      {item.serving!==undefined&&<p className="text-xs text-muted">Etikett: {fmt(item.serving)} g pro Portion. Ein eigener Scoop kann anders wiegen.</p>}
      {item.active&&<p className="text-xs text-muted">Die Kreatinmenge beschreibt den Inhalt deiner Eingabe, keine Verzehr-Empfehlung.</p>}
      {preview&&<div role="status" className="grid gap-0.5 text-xs text-accent" data-bodyquest-catalog-preview>
        <p>Für deine Menge: {fmt(preview.grams)} g Pulver</p>
        {!preview.unknown?<p>{macroNutrients.map(key=>names[key]+(preview.upper.includes(key)?"≤ ":"")+fmt(preview.macros[key])+(key==="kcal"?" kcal":" g")).join(" · ")}</p>
          :<p>Für dieses Produkt sind keine Kalorien oder Makros deklariert.</p>}
        {preview.active!==undefined&&<p>Davon Kreatin: {fmt(preview.active)} g</p>}
        {preview.upper.length>0&&<p className="text-muted">Bei „kleiner als“ rechnet das Tagebuch mit der aufgerundeten Obergrenze.</p>}
      </div>}
      <button type="submit" className="btn-primary min-h-11 text-sm" disabled={!ready||!preview}>Zum Ernährungstagebuch hinzufügen</button>
    </form>}
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <a href={item.source} rel="noreferrer noopener" target="_blank" className="text-accent underline underline-offset-2">Herstellerangaben</a>
      <button type="button" onClick={()=>onManual(name)} className="btn-ghost min-h-11 px-2 text-xs">Anderes Etikett? Manuell eintragen</button>
    </div>
    <p className="text-xs text-muted">Stand: {supplementCatalogDate.split("-").reverse().join(".")}. Vergleiche bei abweichenden Packungen das Etikett. Milch und weitere Zusätze separat eintragen.</p>
  </div>;
}

type AmountProps={item:CatalogSupplement;ready:boolean;onManual:(name:string,mode?:SupplementMode)=>void;onAdd:(entry:NutritionSupplement)=>boolean};

function CatalogAmount(props:AmountProps){
  return props.item.dose ? <LabelAmount {...props}/> : <PowderAmount {...props}/>;
}

const labelBasis=(amount:number,unit:NonNullable<CatalogSupplement["dose"]>["unit"])=>unit==="g"?fmt(amount)+" g":labelledPortion(amount,unit);
function LabelAmount({item,ready,onManual,onAdd}:AmountProps){
  const [amount,setAmount]=useState("");
  const dose=item.dose!;
  const name=catalogSupplementName(item);
  const preview=catalogSupplementDose(item,amount);
  const macros=dose.unit==="g"?catalogSupplementNutrition(item,"grams",amount,""):null;
  return <form className="grid min-w-0 gap-2" onSubmit={event=>{
    event.preventDefault();
    if(!ready||!preview)return;
    const saved=onAdd({id:crypto.randomUUID(),name:name.slice(0,100),
      ...(dose.unit==="g"?{mode:"grams"}:{mode:"portions",portionUnit:dose.unit}),
      amount:preview.amount,...(macros?.macros??zeros()),...(macros&&!macros.unknown?{}:{macroUnknown:true}),
      ...(macros?.upper.length?{macroUpper:macros.upper}:{}),micros:preview.micros});
    if(saved)setAmount("");
  }}>
    <p className="text-xs text-muted">Etikettbasis: {labelBasis(dose.count,dose.unit)}. Nur die tatsächlich eingenommene Menge erfassen.</p>
    <label className="grid gap-1 text-xs">{dose.unit==="g"?"Verwendete Gramm":dose.unit==="ml"?"Eingenommene Menge (ml)":`Anzahl eingenommener ${portionWords[dose.unit][1]}`}
      <input className={fields} autoComplete="off" inputMode="decimal" maxLength={9} value={amount} onChange={event=>setAmount(event.target.value)} />
    </label>
    <details className="rounded-lg border border-accent/20 p-2">
      <summary className="min-h-10 cursor-pointer py-2 text-xs">Deklarierte Mengen für {labelBasis(dose.count,dose.unit)}</summary>
      <MicroRows amounts={dose.values}/>
    </details>
    {preview&&<div className="grid gap-1" data-bodyquest-micro-preview>
      <p className="text-xs font-semibold text-accent">Für deine Menge: {labelBasis(preview.amount,dose.unit)}</p>
      {macros&&!macros.unknown&&<p className="text-xs text-accent">{macroNutrients.map(key=>names[key]+(macros.upper.includes(key)?"≤ ":"")+fmt(macros.macros[key])+(key==="kcal"?" kcal":" g")).join(" · ")}</p>}
      <MicroRows amounts={preview.micros}/>
    </div>}
    <button type="submit" className="btn-primary min-h-11 text-sm" disabled={!ready||!preview}>Zum Ernährungstagebuch hinzufügen</button>
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <a href={item.source} rel="noreferrer noopener" target="_blank" className="text-accent underline underline-offset-2">Herstellerangaben</a>
      <button type="button" onClick={()=>onManual(name,dose.unit==="g"?"grams":"portions")} className="btn-ghost min-h-11 px-2 text-xs">Anderes Etikett? Manuell eintragen</button>
    </div>
  </form>;
}
