"use client";
import {useEffect,useRef,useState} from "react";
import {recentMealGrams,scaleRecentMeal,type DiaryMeal,type DiaryMealDraft,type DiaryMealType} from "@/lib/healthRecentMeals.mjs";

const field="min-h-11 w-full min-w-0 rounded-lg border border-white/20 bg-surface px-2.5 text-sm";
const types:DiaryMealType[]=["Frühstück","Mittagessen","Abendessen","Snacks"];
const format=new Intl.NumberFormat("de-DE",{maximumFractionDigits:1});

export function HealthRecentMeals({meals,date,today,onSave}:{
  meals:DiaryMeal[];date:string;today:string;onSave:(meal:DiaryMealDraft)=>boolean;
}){
  const [picked,setPicked]=useState<DiaryMeal|null>(null);
  const [amount,setAmount]=useState("");
  const [type,setType]=useState<DiaryMealType>("Mittagessen");
  const [saved,setSaved]=useState("");
  const inputRef=useRef<HTMLHeadingElement>(null);
  const firstRef=useRef<HTMLButtonElement>(null);
  const trigger=useRef<HTMLButtonElement|null>(null);
  useEffect(()=>{if(picked) inputRef.current?.focus();},[picked]);
  const preview=picked?scaleRecentMeal(picked,amount):null;
  const inGrams=picked&&recentMealGrams(picked.amount)!==null;
  function close(){ setPicked(null);requestAnimationFrame(()=>{const target=trigger.current?.isConnected?trigger.current:firstRef.current; target?.focus();}); }
  return <section className="grid gap-2 rounded-xl border border-accent/25 p-3" aria-labelledby="health-recent-meals">
    <h3 id="health-recent-meals" className="font-semibold">Zuletzt gegessen</h3>
    {!meals.length?<p className="text-xs text-muted">Neue Tagebucheinträge erscheinen hier auf diesem Gerät.</p>
    :<div className="flex flex-wrap gap-1.5">
      {meals.map((meal,index)=><button type="button" ref={index===0?firstRef:undefined} key={meal.id} aria-pressed={picked?.id===meal.id}
        className="btn-ghost min-h-11 max-w-full whitespace-normal break-words px-2 text-start text-xs"
        aria-label={`Nochmal eintragen: ${meal.name}`} onClick={event=>{
          trigger.current=event.currentTarget;setSaved("");setPicked(meal);setType(meal.type);setAmount(String(recentMealGrams(meal.amount)??1));
        }}>{meal.name}</button>)}
    </div>}
    {picked&&<form className="grid gap-2 rounded-lg bg-white/5 p-2" onSubmit={event=>{
      event.preventDefault();
      if(preview&&onSave({...preview,type})){setSaved(picked.name+" erneut eingetragen.");close();}
    }}>
      <h4 ref={inputRef} tabIndex={-1} className="break-words text-sm font-medium">{picked.name}</h4>
      <p className="text-xs text-muted">Eintrag für {date===today?"heute":date.split("-").reverse().join(".")}. Die Werte stammen aus deiner letzten Portion.</p>
      <div className="grid grid-cols-2 gap-2">
        {inGrams?<label className="grid gap-1 text-xs">Portion (g)<input className={field} inputMode="decimal" maxLength={9}
          value={amount} onChange={event=>setAmount(event.target.value)} /></label>
        :<label className="grid gap-1 text-xs">Portion<select aria-label="Portion" className={field} value={amount} onChange={event=>setAmount(event.target.value)}>
          <option value="0.5">Halbe Portion</option><option value="1">Gleiche Portion</option><option value="1.5">1½ Portionen</option><option value="2">Doppelte Portion</option>
        </select></label>}
        <label className="grid gap-1 text-xs">Mahlzeit<select aria-label="Mahlzeit" className={field} value={type} onChange={event=>setType(event.target.value as DiaryMealType)}>
          {types.map(kind=><option key={kind}>{kind}</option>)}
        </select></label>
      </div>
      {preview?<p className="text-xs text-muted">Ca. {format.format(preview.kcal)} kcal · {format.format(preview.protein)} g Protein · {format.format(preview.carbs)} g KH · {format.format(preview.fat)} g Fett</p>
        :<p className="text-xs text-muted">Bitte eine gültige Portion eingeben.</p>}
      <div className="flex flex-wrap gap-1.5">
        <button type="submit" className="btn-primary min-h-11 text-sm" disabled={!preview}>Erneut ins Tagebuch</button>
        <button type="button" className="btn-ghost min-h-11 text-sm" onClick={close}>Abbrechen</button>
      </div>
    </form>}
    {saved&&<p role="status" className="text-xs text-muted">{saved}</p>}
  </section>;
}
