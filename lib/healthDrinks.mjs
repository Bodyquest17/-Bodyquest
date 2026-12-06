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
    output[key]=rounded(value*amount/100);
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
    out.push({id:row.id,name:row.name.trim(),ml:row.ml,nutrition});
  }
  return out;
}

// Exact product formulations on the official German labels, not generic recipes.
const cola="https://www.coca-cola.com/de/de/brands/";
const labeled=[
  ["Coca-Cola Original Taste",42,10.6,cola+"brand-coca-cola",["cola","coca cola"]],
  ["Coca-Cola Zero Sugar",0.2,0,cola+"coca-cola-zero-sugar",["cola zero","coca cola zero"]],
  ["Fanta Orange",32,7.7,cola+"fanta/fanta",["fanta"]],
  ["Fanta Orange Zero Sugar",3,0.4,cola+"fanta/fanta",["fanta zero"]],
  ["Sprite",33,7.9,cola+"brand-sprite/sprite",[]],
  ["Sprite Zero Sugar",1,0,cola+"brand-sprite/sprite",["sprite zero"]],
  ["Red Bull Energy Drink (Original)",46,11,"https://www.redbull.com/de-de/energydrink/products/red-bull-energy-drink-zutaten",["redbull","red bull"]],
].map(([name,kcal,carbs,href,aliases])=>({
  name,kcal,protein:0,carbs,fat:0,aliases, basis:"per100ml",
  source:{kind:"label",href,label:"Herstellerwert pro 100 ml"},
}));
const normalized=value=>value.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/[^a-z0-9 ]/g," ").replace(/ +/g," ").trim();
export function searchDiaryDrinks(query) {
  if(typeof query!=="string"||query.trim().length<2)return [];
  const tokens=normalized(query.slice(0,100)).split(" ").filter(Boolean);
  if(!tokens.length)return [];
  const labels=labeled.filter(item=>tokens.every(token=>normalized([item.name,...item.aliases].join(" ")).includes(token)));
  const base=findBasicFoods("drink",query).map(food=>({...food,basis:
    food.source?.kind==="reference"&&["N110000","N128000"].includes(food.source.code)
      &&keys.every(key=>food[key]===0)?"water":"per100g",
  }));
  return [...labels,...base].slice(0,30);
}
