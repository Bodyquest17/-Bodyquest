export const macroNutrients = ["kcal","protein","carbs","fat"];
export const macroGrams = ["protein","carbs","fat"];
export const supplementLimit=50;
export const supplementLabelLimit=12;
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
  for(const key of macroGrams) if(safe(raw[key],1500)&&raw[key]>0)result[key]=round(raw[key]);
  return result;
}
export function exampleMacroGoals(calories,age){
  if (!safe(calories,6000)||calories<1000||!safe(age,120)||age<19)return null;
  return {protein:round(calories*0.2/4),carbs:round(calories*0.5/4),fat:round(calories*0.3/9)};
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
  if (kind==="supplement-labels")return "bodyquest-supplement-labels:v1:"+owner;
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
    result.push({id:row.id,name:row.name,mode:row.mode,amount:row.amount,...Object.fromEntries(macroNutrients.map(key=>[key,row[key]]))});
  }
  return result;
}

const labelKey=(name,mode)=>JSON.stringify([name.trim().toLowerCase(),mode]);
export function parseSupplementLabels(raw){
  if(!Array.isArray(raw))return [];
  const seen=new Set(), result=[];
  for(const row of raw.slice(0,supplementLabelLimit)){
    if(!row||typeof row.name!=="string"||!row.name.trim()||row.name.length>100
      ||!supplementNutrition(row.mode,row.mode==="grams"?"100":"1",row.label))continue;
    const id=labelKey(row.name,row.mode);
    if(seen.has(id))continue;
    seen.add(id);
    result.push({id,name:row.name.trim(),mode:row.mode,label:Object.fromEntries(macroNutrients.map(key=>[key,row.label[key].trim()]))});
  }
  return result;
}
export function rememberSupplementLabel(last,entry){
  const [clean]=parseSupplementLabels([entry]);
  return clean?[clean,...last.filter(row=>row.id!==clean.id)].slice(0,supplementLabelLimit):last;
}
