import {nutritionStorageKey,parseSupplements} from "./health-macros.mjs";

// Count calendar days, not elapsed hours; no future days or other accounts.
export function recentSupplementSlots(owner,date){
  if(!nutritionStorageKey(owner,"supplements",date))return [];
  const selected=new Date(date+"T12:00:00Z");
  if(!Number.isFinite(selected.getTime())||selected.toISOString().slice(0,10)!==date)return [];
  return Array.from({length:7},(_,offset)=>{
    const day=new Date(selected);
    day.setUTCDate(day.getUTCDate()-offset);
    const date=day.toISOString().slice(0,10);
    return {date,key:nutritionStorageKey(owner,"supplements",date)};
  }).filter(item=>item.key);
}

export function recentSupplementPortions(days){
  const seen=new Set(),recent=[];
  for(const day of Array.isArray(days)?days.slice(0,7):[]){
    if(!day||typeof day.date!=="string")continue;
    const entries=parseSupplements(day.entries);
    for(let i=entries.length-1;i>=0;i--){
      const entry=entries[i];
      const name=entry.name.trim().toLocaleLowerCase("de-DE").replace(/\s+/g," ");
      if(seen.has(name))continue;
      seen.add(name);
      // A parallel edit invalidates confirmation rather than silently changing the portion.
      recent.push({date:day.date,entry,key:JSON.stringify([day.date,entry])});
      if(recent.length===5)return recent;
    }
  }
  return recent;
}
