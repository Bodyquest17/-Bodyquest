import {micronutrients,parseMicroAmounts,scaleMicroAmounts,parseManualMicros} from "./supplement-micros.mjs";

// Regulation (EU) 1169/2011, Annex XIII A.1: adult food-labelling NRVs,
// never personal requirements or tolerable upper intake levels.
export const adultMicroReference=Object.freeze({
  a:800,d:5,e:12,k:75,c:80,b1:1.1,b2:1.4,b3:16,b6:1.4,b9:200,b12:2.5,b7:50,b5:6,
  potassium:2000,chloride:800,calcium:800,phosphorus:700,magnesium:375,iron:14,zinc:10,
  copper:1,manganese:2,fluoride:3.5,selenium:55,chromium:40,molybdenum:50,iodine:150,
});
export const microReferenceSource="https://publications.europa.eu/resource/cellar/0d97f4fa-212e-11f0-af23-01aa75ed71a1.0004.02/DOC_1#page=58";
export const dailyMicroKeys=Object.keys(micronutrients).filter(key=>micronutrients[key].group!=="other");
const round=n=>Math.round((n+Number.EPSILON)*1e6)/1e6;
const pick=(data,keys)=>Object.fromEntries(keys.filter(key=>Object.hasOwn(data,key)).map(key=>[key,data[key]]));
const fromFood=[["potassium",3],["calcium",4],["magnesium",5],["iron",6],["zinc",7],["c",8]];
export function foodMicrosForPortion(food,grams){
  if(food?.source?.kind!=="reference"||!Array.isArray(food.details)||!Number.isFinite(grams)||grams<1||grams>5000)return {};
  return scaleMicroAmounts(Object.fromEntries(fromFood.map(([key,index])=>[key,food.details[index]])),grams/100);
}
export function normalizeFoodMicroParts(raw){
  if(!Array.isArray(raw))return [];
  return raw.slice(0,12).map(part=>pick(parseMicroAmounts(part),dailyMicroKeys));
}
export function parsePortionMicroLabel(raw){
  if(!raw||typeof raw!=="object"||Array.isArray(raw))return {};
  return parseManualMicros(pick(raw,dailyMicroKeys));
}
export function portionMicroLabel(rawLabel,basis,quantity){
  const values=parsePortionMicroLabel(rawLabel);
  if(values===null)return null;
  if(basis==="portion"||!Object.keys(values).length)return values;
  if(basis!=="per100"||!Number.isFinite(quantity)||quantity<=0||quantity>60000)return null;
  const scaled=scaleMicroAmounts(values,quantity/100);
  return Object.keys(values).some(key=>!Object.hasOwn(scaled,key))?null:scaled;
}
export function mergePortionMicroLabel(rawParts,rawLabel,basis="portion",quantity=null){
  const parts=normalizeFoodMicroParts(rawParts);
  const label=portionMicroLabel(rawLabel,basis,quantity);
  if(label===null)return null;
  if(!Object.keys(label).length||parts.length>1)return parts;
  return [{...parts[0],...label}];
}
export function scaleFoodMicroParts(raw,factor){
  return normalizeFoodMicroParts(raw).map(part=>scaleMicroAmounts(part,factor));
}
export function mealMicrosFingerprint(draft){
  // Include all editable values, not the meal category or display-only copy.
  return JSON.stringify([draft.name.trim(),draft.amount.trim(),String(draft.kcal),String(draft.protein),String(draft.carbs),String(draft.fat)]);
}
export function microGoalStorageKey(owner){
  return typeof owner==="string"&&/^[a-zA-Z0-9_-]{1,128}$/.test(owner)?"bodyquest-micro-goals:v1:"+owner:null;
}
export function parseMicroGoals(raw){
  return Object.fromEntries(Object.entries(pick(parseMicroAmounts(raw),dailyMicroKeys)).filter(([,n])=>n>0&&n<=100000));
}

export function dailyMicroBalance({meals,supplements,drinks,goals,showReference}){
  const personal=parseMicroGoals(goals);
  const known={};
  let recorded=0;
  const collect=(values,source)=>{
    recorded++;
    for(const [key,value] of Object.entries(pick(parseMicroAmounts(values),dailyMicroKeys))){
      const row=known[key]??={food:null,supplement:null,positions:0};
      row[source]=round((row[source]??0)+value);
      row.positions++;
    }
  };
  for(const meal of meals){
    const parts=normalizeFoodMicroParts(meal?.foodMicroParts);
    for(const part of parts.length?parts:[{}])collect(part,"food");
  }
  for(const item of drinks)collect(item?.micros,"food");
  for(const item of supplements)collect(item?.micros,"supplement");
  return dailyMicroKeys.map(id=>{
    const row=known[id],goal=personal[id]??(showReference?adultMicroReference[id]:undefined)??null;
    const total=row?round((row.food??0)+(row.supplement??0)):null;
    return {id,...micronutrients[id],food:row?.food??null,supplement:row?.supplement??null,
      total,goal,targetKind:Object.hasOwn(personal,id)?"personal":goal!==null?"reference":null,
      delta:goal!==null&&total!==null?round(goal-total):null,covered:row?.positions??0,recorded};
  });
}
