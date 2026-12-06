"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import {macroNutrients,supplementLimit,type NutritionSupplement} from "@/lib/health-macros.mjs";
import {recentSupplementPortions,recentSupplementSlots} from "@/lib/recent-supplements.mjs";
import {MicroRows,portionWords} from "./HealthSupplementMicros";

const fmt=(n:number)=>n.toLocaleString("de-DE",{maximumFractionDigits:8});
const amountLabel=(entry:NutritionSupplement)=>`${fmt(entry.amount)} ${entry.mode==="grams"?"g":entry.portionUnit?portionWords[entry.portionUnit][entry.amount===1?0:1]:entry.amount===1?"Portion":"Portionen"}`;
const names={kcal:"",protein:"Eiweiß ",carbs:"KH ",fat:"Fett "};

export function HealthRecentSupplements({owner,date,entries,ready,onAdd}:{
  owner:string;date:string;entries:NutritionSupplement[];ready:boolean;onAdd:(entry:NutritionSupplement)=>boolean;
}){
  const slots=useMemo(()=>recentSupplementSlots(owner,date),[owner,date]);
  const scope=slots[0]?.key;
  const [history,setHistory]=useState<{scope:string;days:{date:string;entries:unknown}[]}|null>(null);
  const [open,setOpen]=useState(false);
  const [selection,setSelection]=useState("");
  const [status,setStatus]=useState("");
  const summary=useRef<HTMLElement|null>(null);
  const selectedButton=useRef<HTMLButtonElement|null>(null);
  useEffect(()=>{
    if(!scope||!ready||!open)return;
    const sync=()=>setHistory({scope,days:slots.slice(1).map(slot=>{
      try{return {date:slot.date,entries:JSON.parse(localStorage.getItem(slot.key)??"null")};}
      catch{return {date:slot.date,entries:null};}
    })});
    sync();
    const listener=(e:StorageEvent)=>{if(e.key===null||slots.some(slot=>slot.key===e.key))sync();};
    window.addEventListener("storage",listener);
    return ()=>window.removeEventListener("storage",listener);
  },[scope,ready,open,slots]);
  const choices=useMemo(()=>ready&&scope?recentSupplementPortions([{date,entries},...(history?.scope===scope?history.days:[])]):[],
    [scope,date,entries,ready,history]);
  const picked=choices.find(choice=>choice.key===selection);
  const entry=picked?.entry;
  const actionable=ready&&entries.length<supplementLimit;
  if(!scope)return null;

  function clear(restoreFocus=true){
    setSelection("");
    if(restoreFocus)selectedButton.current?.focus();
  }

  return <details data-bodyquest-recent-supplements className="mb-3 rounded-lg border border-accent/20 p-2.5"
    onToggle={event=>{setOpen(event.currentTarget.open);if(!event.currentTarget.open){clear(false);setStatus("");}}}>
    <summary ref={summary} className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Zuletzt eingetragene Supplements</summary>
    <p className="text-xs text-muted">Bis zu fünf Produkte vom gewählten Tag und den sechs Tagen davor. Die bereits erfasste Menge bleibt gleich. Keine Dosierungsempfehlung.</p>
    {open&&<div className="mt-2 grid gap-2">
      {history?.scope===scope&&!choices.length&&<p className="text-xs text-muted">Für diesen Zeitraum sind auf diesem Gerät keine Portionen gespeichert.</p>}
      {choices.map(choice=><button type="button" className="btn-ghost min-h-11 min-w-0 break-words text-start text-sm"
        key={choice.key} disabled={!actionable} aria-pressed={choice.key===selection} onClick={event=>{
          selectedButton.current=event.currentTarget;setSelection(choice.key);setStatus("");
        }}>{choice.entry.name} · {amountLabel(choice.entry)}</button>)}
      {entry&&picked&&<div className="grid gap-2 rounded-lg bg-white/5 p-2.5" aria-label="Supplement-Portion prüfen">
        <p className="text-sm break-words"><strong>{entry.name} · {amountLabel(entry)}</strong></p>
        <p className="text-xs text-muted">Eintrag vom {picked.date.slice(8,10)}.{picked.date.slice(5,7)}.{picked.date.slice(0,4)}</p>
        <p className="text-xs text-muted">{entry.macroUnknown?"Keine Kalorien oder Makros deklariert":
          macroNutrients.map(k=>names[k]+(entry.macroUpper?.includes(k)?"≤ ":"")+fmt(entry[k])+(k==="kcal"?" kcal":" g")).join(" · ")}</p>
        {entry.micros&&<MicroRows amounts={entry.micros}/>}
        {entry.creatineGrams!==undefined&&<p className="text-xs text-muted">Davon Kreatin: {fmt(entry.creatineGrams)} g</p>}
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-primary min-h-11 text-sm" disabled={!actionable} onClick={()=>{
            if(!onAdd({...entry,id:crypto.randomUUID()})){setStatus("Supplement konnte nicht erneut eingetragen werden.");return;}
            clear(false);summary.current?.focus();setStatus("Supplement erneut eingetragen. Tageswerte aktualisiert.");
          }}>Diese Portion erneut eintragen</button>
          <button type="button" className="btn-ghost min-h-11 text-sm" onClick={()=>clear()}>Abbrechen</button>
        </div>
      </div>}
      {selection&&!picked&&<p role="status" className="text-xs text-muted">Der ursprüngliche Eintrag hat sich geändert. Wähle die Portion erneut aus.</p>}
      {status&&<p role="status" className="text-xs text-muted">{status}</p>}
    </div>}
  </details>;
}
