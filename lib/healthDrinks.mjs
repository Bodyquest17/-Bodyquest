import {parseMicroAmounts} from "./supplement-micros.mjs";
import pantryLabels from "./health-drink-pantry-labels.json" with {type:"json"};
import {brandedDrinkLabels} from "./branded-drink-labels.mjs";
import {findBasicFoods} from "./healthFoodCatalog.mjs";
const keys=["kcal","protein","carbs","fat"];
export const drinkLimit=80;
const valid=(value,max)=>typeof value==="number"&&Number.isFinite(value)&&value>=0&&value<=max;
const number=(raw,max)=>{
  if(typeof raw!=="string"||!/^\d{1,5}(?:[.,]\d{1,2})?$/.test(raw.trim()))return null;
  const n=Number(raw.trim().replace(",","."));
  return valid(n,max)?n:null;
};
const rounded=value=>Math.round((value+Number.EPSILON)*100)/100;
const upperRounded=value=>Math.ceil(value*100-1e-10)/100;
const declaredUpper=(raw,allowed)=>allowed.filter(key=>Array.isArray(raw)&&raw.includes(key));
export function drinkStorageKey(owner,date){
  if(typeof owner!=="string"||!/^[a-zA-Z0-9_-]{1,128}$/.test(owner)||typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
  const d=new Date(date+"T12:00:00Z");
  return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===date?`bodyquest-drinks:v1:${owner}:${date}`:null;
}
export function parseDrinkVolume(raw){
  const n=number(raw,5000);
  return n!==null&&n>=1?n:null;
}
export function computeDrinkNutrition(basis,milliliters,grams,label){
  const ml=parseDrinkVolume(milliliters);
  if(ml===null)return null;
  if(basis==="water")return Object.fromEntries(keys.map(key=>[key,0]));
  if(!label||typeof label!=="object"||!["per100g","per100ml"].includes(basis))return null;
  const amount=basis==="per100g"?parseDrinkVolume(grams):ml;
  if(amount===null)return null;
  const output={};
  for(const key of keys){
    const max=key==="kcal"?1000:100;
    const value=typeof label[key]==="string"?number(label[key],max):label[key];
    if(!valid(value,max))return null;
    output[key]=(Array.isArray(label.upper)&&label.upper.includes(key)?upperRounded:rounded)(value*amount/100);
  }
  return output;
}
export function parseDrinkEntries(raw){
  if(!Array.isArray(raw))return [];
  const seen=new Set(),out=[];
  for(const row of raw.slice(0,drinkLimit)){
    if(!row||typeof row.id!=="string"||!/^[a-zA-Z0-9_-]{1,128}$/.test(row.id)||seen.has(row.id)
      ||typeof row.name!=="string"||!row.name.trim()||row.name.length>120||!valid(row.ml,5000)||row.ml<1)continue;
    const nutrition=row.nutrition&&keys.every(key=>valid(row.nutrition[key],key==="kcal"?50000:5000))
      ?Object.fromEntries(keys.map(key=>[key,row.nutrition[key]])):null;
    seen.add(row.id);
    const upper=nutrition?declaredUpper(row.upper,keys):[];
    const sourceCode=nutrition&&typeof row.sourceCode==="string"&&/^\d{8,14}$/.test(row.sourceCode)?row.sourceCode:null;
    const micros=nutrition?parseMicroAmounts(row.micros):{};
    out.push({id:row.id,name:row.name.trim(),ml:row.ml,nutrition,...(Object.keys(micros).length?{micros}:{}),...(upper.length?{upper}:{}),...(sourceCode?{sourceCode}:{})});
  }
  return out;
}

const labeled=[...brandedDrinkLabels,...pantryLabels].map(({href,sourceLabel,...row})=>({
  ...row, basis:"per100ml",
  group:/Fruchtschorle/i.test(row.name)?"spritzer":
    row.group==="Softdrinks"?(/Cola/i.test(row.name)?"cola-mix":"lemonade"):row.group,
  source:{kind:"label",href,label:sourceLabel??"Herstellerwert pro 100 ml"},
}));
const normalized=value=>value.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/ß/g,"ss").replace(/([aou])e/g,"$1").replace(/[^a-z0-9 ]/g," ").replace(/ +/g," ").trim();
const collator=new Intl.Collator("de",{sensitivity:"base"});
export const brandedDrinkCount=labeled.length;
export const drinkBrands=[...new Set(labeled.map(item=>item.brand))].sort(collator.compare);
export const drinkGroupNames=Object.freeze({
  cola:"Cola", "cola-mix":"Cola-Mix", energy:"Energy-Drinks", fassbrause:"Fassbrause", "iced-tea":"Eistee",
  lemonade:"Limonaden", sport:"Sportgetränke", spritzer:"Schorlen",
  "Pflanzendrinks":"Pflanzendrinks", "Säfte & Nektare":"Säfte & Nektare",
});
export const drinkGroups=[...new Set(labeled.map(item=>item.group))].sort((a,b)=>collator.compare(drinkGroupNames[a]??a,drinkGroupNames[b]??b));
export function searchDiaryDrinks(query,options={}) {
  if(typeof query!=="string"||(query.trim().length<2&&!options.brand&&!options.group))return [];
  const q=normalized(query.slice(0,100));
  const tokens=q.split(" ").filter(Boolean);
  const score=item=>normalized(item.name)===q?3:normalized(item.name).startsWith(q)?2:tokens.filter(token=>normalized(item.name).includes(token)).length/10;
  const labels=labeled.filter(item=>(!options.brand||item.brand===options.brand)&&(!options.group||item.group===options.group)
    &&tokens.every(token=>normalized([item.name,item.brand,...(item.aliases??[])].join(" ")).includes(token)))
    .sort((a,b)=>score(b)-score(a)||collator.compare(a.name,b.name));
  const base=(options.brand||options.group||!tokens.length?[]:findBasicFoods("drink",query)).map(food=>({...food,basis:
    food.source?.kind==="reference"&&["N110000","N128000"].includes(food.source.code)
      &&keys.every(key=>food[key]===0)?"water":"per100g",
  }));
  return [...labels,...base];
}

// Today (selected diary date) plus six earlier local calendar dates. UTC
// arithmetic is used on date strings only, so DST won't skip a diary day.
export function recentDrinkStorageKeys(owner,date){
  if(!drinkStorageKey(owner,date))return [];
  const day=new Date(date+"T12:00:00Z");
  return Array.from({length:7},(_,i)=>{
    const earlier=new Date(day);
    earlier.setUTCDate(day.getUTCDate()-i);
    return drinkStorageKey(owner,earlier.toISOString().slice(0,10));
  }).filter(Boolean);
}
export function recentDrinkPortions(days){
  const found=new Set(),out=[];
  for(const raw of Array.isArray(days)?days.slice(0,7):[]){
    for(const entry of parseDrinkEntries(raw).reverse()){
      const name=entry.name.toLowerCase().trim().replace(/\s+/g," ");
      if(name==="wasser"&&!entry.sourceCode&&entry.nutrition&&keys.every(key=>entry.nutrition[key]===0))continue;
      const identity=entry.sourceCode?"off:"+entry.sourceCode:name;
      if(found.has(identity))continue;
      found.add(identity);
      out.push({...entry,recencyKey:identity});
      if(out.length===5)return out;
    }
  }
  return out;
}
