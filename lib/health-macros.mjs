import {parseMicroAmounts} from "./supplement-micros.mjs";
export const macroNutrients = ["kcal","protein","carbs","fat"];
export const macroGrams = ["protein","carbs","fat"];
export const exampleMacroSplit = Object.freeze({protein:20,carbs:50,fat:30});
const kcalPerGram = {protein:4,carbs:4,fat:9};
export const supplementLimit=50;
export const zeros=()=>({kcal:0,protein:0,carbs:0,fat:0});
const round=n=>Math.round((n+Number.EPSILON)*10)/10;
const safe=(n,max)=>typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=max;
export function parseNutritionNumber(raw,max){
  if (typeof raw!=="string"||!/^\d{1,5}(?:[.,]\d{1,3})?$/.test(raw.trim())) return null;
  const n=Number(raw.trim().replace(",","."));
  return safe(n,max) ? n : null;
}
export function netNutrition(meals,supplements){
  const total=zeros();
  for(const entry of [...meals,...supplements]) for(const key of macroNutrients) if(safe(entry?.[key],1000000)) total[key]+=entry[key];
  return Object.fromEntries(macroNutrients.map(key=>[key,round(total[key])]));
}
export function nutrientBalance(consumed,target){
  if(!safe(target,1000000)||target===0) return null;
  const difference=round(target-consumed);
  return {kind:difference>0?"left":difference<0?"over":"met", grams:Math.abs(difference)};
}
export function parseMacroGoals(raw){
  const result={};
  if(!raw||typeof raw!=="object")return result;
  const split=parseMacroSplit(raw.split);
  if(split)return {split};
  for(const key of macroGrams) if(safe(raw[key],1500)&&raw[key]>0)result[key]=round(raw[key]);
  return result;
}
export function exampleMacroGoals(calories,age){
  if (!safe(calories,6000)||calories<1000||!safe(age,120)||age<19)return null;
  return allocateMacroCalories(calories,exampleMacroSplit).grams;
}
const basisPoints=n=>Math.round(n*100);
export function macroSplitTotal(split){
  return macroGrams.reduce((sum,key)=>sum+basisPoints(split[key]),0)/100;
}
export function parseMacroSplit(raw){
  if(!raw||typeof raw!=="object"||!macroGrams.every(key=>safe(raw[key],100)))return null;
  const split=Object.fromEntries(macroGrams.map(key=>[key,basisPoints(raw[key])/100]));
  const total=macroSplitTotal(split);
  return total>0&&total<=100?split:null;
}
export function parseMacroSplitFields(raw){
  if(!raw||typeof raw!=="object")return null;
  const out={};
  for(const key of macroGrams){
    const value=typeof raw[key]==="string"?raw[key].trim():"";
    if(value&&!/^\d{1,3}(?:[.,]\d{1,2})?$/.test(value))return null;
    const percent=value?Number(value.replace(",",".")):0;
    if(!safe(percent,100))return null;
    out[key]=percent;
  }
  return out;
}
export function allocateMacroCalories(budget,rawSplit){
  const split=parseMacroSplit(rawSplit);
  if(!split||!safe(budget,1000000)||budget<=0)return null;
  const pct=macroSplitTotal(split);
  const energy=Object.fromEntries(macroGrams.map(key=>[key,round(budget*(basisPoints(split[key])/10000))]));
  const grams=Object.fromEntries(macroGrams.map(key=>[key,round(budget*(basisPoints(split[key])/10000)/kcalPerGram[key])]));
  return {pct,energy,grams,allocated:round(budget*(pct/100)),remaining:round(budget*((100-pct)/100))};
}
export function resolveMacroGoals(goals,budget){
  if(!goals.split)return goals;
  const result=allocateMacroCalories(budget,goals.split);
  return result?Object.fromEntries(macroGrams.filter(key=>result.grams[key]>0).map(key=>[key,result.grams[key]])):{};
}
export function macroCalorieEstimate(grams){
  return round(macroGrams.reduce((sum,key)=>sum+(safe(grams[key],1500)?grams[key]*kcalPerGram[key]:0),0));
}
export function supplementNutrition(mode,amount,label){
  if(mode!=="grams"&&mode!=="portions")return null;
  if(!label||typeof label!=="object")return null;
  const n=parseNutritionNumber(amount,mode==="grams"?5000:100);
  if(n===null||n<=0)return null;
  const factor=mode==="grams"?n/100:n;
  const result=zeros();
  for(const key of macroNutrients){
    const value=parseNutritionNumber(label[key],key==="kcal"?10000:mode==="grams"?100:2000);
    if(value===null)return null;
    result[key]=round(value*factor);
  }
  return result;
}
export function nutritionStorageKey(owner,kind,date){
  if (typeof owner!=="string"||!/^[a-zA-Z0-9_-]{1,128}$/.test(owner))return null;
  if (kind==="goals")return "bodyquest-macro-goals:v1:"+owner;
  if (kind==="supplements"&&typeof date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(date))return "bodyquest-food-supplements:v1:"+owner+":"+date;
  return null;
}
export function parseSupplements(raw){
  if(!Array.isArray(raw))return [];
  const seen=new Set(), result=[];
  for(const row of raw.slice(0,supplementLimit)){
    if(!row||typeof row.id!=="string"||!/^[a-zA-Z0-9_-]{1,128}$/.test(row.id)||seen.has(row.id)
      ||typeof row.name!=="string"||!row.name.trim()||row.name.length>100
      ||!["grams","portions"].includes(row.mode)||!safe(row.amount,row.mode==="grams"?5000:100)||row.amount<=0
      ||!macroNutrients.every(key=>safe(row[key],1000000)))continue;
    seen.add(row.id);
    const macroUpper=macroNutrients.filter(key=>Array.isArray(row.macroUpper)&&row.macroUpper.includes(key));
    const macroUnknown=row.macroUnknown===true&&macroNutrients.every(key=>row[key]===0);
    const micros=parseMicroAmounts(row.micros);
    const portionUnit=row.mode==="portions"&&["tablet","capsule","sachet","bottle","drop","ml"].includes(row.portionUnit)?row.portionUnit:undefined;
    result.push({id:row.id,name:row.name,mode:row.mode,amount:row.amount,...Object.fromEntries(macroNutrients.map(key=>[key,row[key]])),
      ...(safe(row.creatineGrams,Math.min(row.amount,5000))?{creatineGrams:row.creatineGrams}:{}),
      ...(macroUnknown?{macroUnknown:true}:{}),
      ...(Object.keys(micros).length?{micros}:{}),
      ...(portionUnit?{portionUnit}:{}),
      ...(macroUpper.length&&!macroUnknown?{macroUpper}:{})});
  }
  return result;
}
