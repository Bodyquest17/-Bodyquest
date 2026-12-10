"use client";
import {useMemo,useState} from "react";
import {Plus,Search,Trash2} from "lucide-react";
import {basicFoods,findBasicFoods,type BasicFood} from "@/lib/healthFoodCatalog.mjs";
import {findQuickMealTemplates,matchPhotoMeal,quickMealExamples,suggestQuickMeal,totalQuickMeal,type QuickMealRow,type QuickMealTotals,type PhotoMealPending} from "@/lib/healthQuickMeal.mjs";
import {HealthMealPhoto} from "@/components/HealthMealPhoto";

const field="w-full min-w-0 rounded-lg border border-white/20 bg-surface px-2.5 py-2 text-sm";
const meals=["Frühstück","Mittagessen","Abendessen","Snacks"] as const;
export type QuickMealType=typeof meals[number];
export function HealthQuickMeal({type,onType,save}:{type:QuickMealType;onType:(type:QuickMealType)=>void;save:(name:string,totals:QuickMealTotals,ingredients:readonly QuickMealRow[])=>boolean}){
  const [text,setText]=useState("");
  const [edited,setEdited]=useState<QuickMealRow[]|null>(null);
  const [addText,setAddText]=useState("");
  const [photoNote,setPhotoNote]=useState("");
  const [photoSource,setPhotoSource]=useState(false);
  const [photoPending,setPhotoPending]=useState<PhotoMealPending[]>([]);
  const [selectedPending,setSelectedPending]=useState<number|null>(null);
  const [saved,setSaved]=useState(false);
  const suggestion=useMemo(()=>text.trim().length>=2 ? suggestQuickMeal(text) : {rows:[],portions:1,unmatched:false},[text]);
  const rows=edited??suggestion.rows;
  const templates=!edited&&!photoSource&&text.trim()?findQuickMealTemplates(text):[];
  const foodSuggestions=!edited&&!rows.length&&/^[\p{L} -]{2,45}$/u.test(text.trim())
    ? findBasicFoods("all",text).slice(0,3) : [];
  const total=totalQuickMeal(rows);
  const matches=addText.trim().length>=2?findBasicFoods("all",addText).filter(food=>!rows.some(r=>r.food.name===food.name)).slice(0,4):[];
  const numeric=new Intl.NumberFormat("de-DE",{maximumFractionDigits:1});

  function updateText(next:string){
    setText(next);setEdited(null);setSaved(false);setPhotoNote("");setPhotoSource(false);setPhotoPending([]);setSelectedPending(null);setAddText("");
  }

  function add(food:BasicFood){
    if(rows.length>=12) return;
    const pending=photoPending.find(item=>item.id===selectedPending);
    setEdited([...rows,{food,grams:pending?.grams??String(food.portionGrams??100)}]);
    if(pending) setPhotoPending(items=>items.filter(item=>item.id!==pending.id));
    setSelectedPending(null);setAddText("");setSaved(false);
  }

  return <div className="grid gap-3 rounded-xl border border-accent/35 bg-accent/5 p-3" aria-labelledby="health-quick-meal">
    <h3 id="health-quick-meal" className="font-semibold"><Search size={16} className="mr-1 inline" aria-hidden="true"/> Mahlzeit schnell erfassen</h3>
    <label className="grid gap-1 text-sm font-medium">Was hast du gegessen?
      <input className={field} value={text} onChange={event=>updateText(event.target.value)} maxLength={200} placeholder="z. B. 2 Lachs-Toast-Sandwiches mit Frischkäse"/>
    </label>
    {!text.trim()&&<div className="flex flex-wrap gap-1.5" aria-label="Mahlzeit-Ideen">
      {quickMealExamples.map(item=><button type="button" key={item.label} className="btn-ghost min-h-11 px-2 text-xs" onClick={()=>updateText(item.input)}>{item.label}</button>)}
    </div>}
    {!!templates.length&&<div className="grid gap-1" role="group" aria-label="Passende Mahlzeiten">
      <p className="text-xs text-muted">Passt eine dieser Mahlzeiten? Zutaten sind Vorschläge.</p>
      <div className="flex flex-wrap gap-1.5">
        {templates.map(item=><button type="button" key={item.label} className="btn-ghost min-h-11 px-2 text-xs" onClick={()=>updateText(item.input)}>{item.label}</button>)}
      </div>
    </div>}
    {!!foodSuggestions.length&&<div className="grid gap-1" role="group" aria-label="Passende Lebensmittel">
      <div className="flex flex-wrap gap-1.5">
        {foodSuggestions.map(food=><button type="button" key={food.name} className="btn-ghost min-h-11 px-2 text-xs" onClick={()=>{
          updateText(food.name);setEdited([{food,grams:String(food.portionGrams??100)}]);
        }}>{food.name}</button>)}
      </div>
    </div>}
    <HealthMealPhoto onResult={result=>{
      const match=matchPhotoMeal(result.ingredients);
      setText("Mahlzeit vom Foto");setEdited(match.rows);setPhotoSource(true);setPhotoPending(match.pending);setSelectedPending(null);setAddText("");setPhotoNote(result.notes);setSaved(false);
    }}/>
    {!!rows.length && <div className="grid gap-2" aria-label="Vorgeschlagene Zutaten">
      <p className="text-xs text-muted">Grobe Richtwerte{!photoSource&&suggestion.portions>1?` für ${suggestion.portions} Stück`:""}. Prüfe Zutaten und Mengen vor dem Speichern.</p>
      {rows.map((row,index)=><div key={row.food.name} className="flex min-w-0 items-center gap-1.5">
        <span className="min-w-0 flex-1 break-words text-sm">{row.food.name}</span>
        <label className="flex w-[5.5rem] shrink-0 items-center gap-1 text-xs">
          <input className={field+" text-right tabular-nums"} inputMode="decimal" maxLength={9}
            aria-label={`Gramm: ${row.food.name}`} value={row.grams} onChange={e=>{setEdited(rows.map((r,i)=>i===index?{...r,grams:e.target.value}:r));setSaved(false);}}/> g
        </label>
        <button type="button" className="grid size-11 shrink-0 place-items-center rounded-lg border border-white/10" aria-label={`${row.food.name} entfernen`} onClick={()=>{setEdited(rows.filter((_,i)=>i!==index));setSaved(false);}}><Trash2 size={15}/></button>
      </div>)}
    </div>}
    {text.trim().length>=2&&!rows.length&&!saved&&!templates.length&&!foodSuggestions.length&&<p className="text-xs text-muted">Keine passenden Zutaten gefunden. Suche sie einzeln oder nutze die manuelle Eingabe.</p>}
    {!photoSource&&suggestion.unmatched&&rows.length>0&&<p className="text-xs text-muted">Nicht alle Wörter wurden zugeordnet. Ergänze fehlende Zutaten.</p>}
    {photoNote&&<p className="text-xs text-muted">{photoNote}</p>}
    {!!photoPending.length&&<div className="grid gap-1.5 text-xs" aria-label="Offene Fotozutaten">
      <p className="text-muted">Ordne diese Vorschläge zu oder lass sie bewusst weg. Bis dahin zeigt die Summe nur zugeordnete Zutaten.</p>
      {photoPending.map(item=><div key={item.id} className="flex flex-wrap items-center gap-1.5">
        <span className="min-w-0 flex-1 break-words">{item.name} · ca. {item.grams} g</span>
        <button type="button" className="btn-ghost min-h-11 px-2" aria-label={`Zutat zuordnen: ${item.name}`}
          aria-pressed={selectedPending===item.id} onClick={()=>{setSelectedPending(item.id);setAddText(item.name);}}>Zuordnen</button>
        <button type="button" className="btn-ghost min-h-11 px-2" aria-label={`Zutat weglassen: ${item.name}`}
          onClick={()=>{setPhotoPending(items=>items.filter(row=>row.id!==item.id));if(selectedPending===item.id){setSelectedPending(null);setAddText("");}}}>Weglassen</button>
      </div>)}
    </div>}
    {(!!rows.length||text.trim().length>=2)&&<details className="rounded-lg border border-accent/20 p-2.5" open={selectedPending!==null||undefined}>
      <summary className="cursor-pointer text-sm"><Plus size={14} className="mr-1 inline" aria-hidden="true"/> Zutat ergänzen</summary>
      <input type="search" aria-label="Zutat suchen" className={field+" mt-2"} value={addText} onChange={event=>setAddText(event.target.value)} maxLength={80} />
      {matches.map(food=><button key={food.name} type="button" className="block min-h-11 text-start text-sm text-accent" onClick={()=>add(food)}>{food.name}</button>)}
      {addText.trim().length>=2&&!matches.length&&<p className="mt-2 text-xs text-muted">Kein weiterer Treffer in der Bibliothek.</p>}
    </details>}
    {total&&<p role="status" className="text-xs text-muted">{photoPending.length?"Bisher zugeordnet: ca. ":"Ca. "}{numeric.format(total.grams)} g · {numeric.format(total.kcal)} kcal · P {numeric.format(total.protein)} g · KH {numeric.format(total.carbs)} g · F {numeric.format(total.fat)} g</p>}
    {!!rows.length&&!total&&<p className="text-xs text-muted">Bitte pro Zutat 1 bis 5.000 g eingeben.</p>}
    {!!rows.length&&<div className="grid grid-cols-2 gap-2">
      <select aria-label="Mahlzeittyp für Schnellerfassung" className={field} value={type} onChange={event=>onType(event.target.value as QuickMealType)}>
        {meals.map(meal=><option key={meal}>{meal}</option>)}
      </select>
      <button type="button" className="btn-primary min-h-11 px-2 text-sm" disabled={!total||saved||photoPending.length>0} onClick={()=>{
        if(!total || saved || photoPending.length) return;
        const name = photoSource ? rows.map(row=>row.food.name).join(" + ") : text.trim()||rows.map(row=>row.food.name).join(" + ");
        if(save(name.slice(0,120),total,rows))setSaved(true);
      }}>{saved?"Übernommen":"Ins Tagebuch"}</button>
    </div>}
    <details className="text-xs text-muted">
      <summary className="cursor-pointer py-2">{basicFoods.length} Einträge in der Bibliothek · Quellen</summary>
      <p>Enthält gerundete Werte aus dem <a className="underline" href="https://blsdb.de/download" target="_blank" rel="noopener noreferrer">Bundeslebensmittelschlüssel 4.0, Max Rubner-Institut</a> (<a className="underline" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>). Portionsgrößen sind Schätzungen.</p>
    </details>
  </div>;
}
