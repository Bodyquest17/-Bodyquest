import data from "./supplement-catalog-data.json" with {type:"json"};
import athleteStack from "./supplement-athlete-stack-data.json" with {type:"json"};
import sportLabels from "./supplement-sport-label-data.json" with {type:"json"};
import microExpanded from "./supplement-micro-expanded-data.json" with {type:"json"};
import microCatalog from "./supplement-micro-catalog-data.json" with {type:"json"};
import {describeMicroAmounts,scaleMicroAmounts} from "./supplement-micros.mjs";
import {macroNutrients,parseNutritionNumber,zeros} from "./health-macros.mjs";

export const supplementCatalog=[...data.variants,...microCatalog,...microExpanded,...athleteStack,...sportLabels];
export const supplementCatalogDate=data.verifiedOn;
const normalized=s=>s.toLowerCase().normalize("NFKD").replace(/\p{M}/gu,"").replace(/ß/g,"ss").replace(/[^a-z0-9]+/g," ").trim();
const creatine=s=>s.replace(/\b(?:creatine?|kreatine?)\b/g,"kreatin");
const phrase=s=>creatine(normalized(s));
const index=supplementCatalog.map(row=>{
  const id=row.family??phrase(row.brand+" "+row.product);
  const title=row.brand+" "+row.product;
  const nutrientWords=row.dose?describeMicroAmounts(row.dose.values).flatMap(({id,label})=>[id==="k"?"Vitamin K":id==="d"?"Vitamin D":label,...({
    calcium:["kalzium"], selenium:["selenium"],
    b9:["folat","folsaeure","vitamin b9"], b12:["vitamin b 12"], epa:["epa"], dha:["dha"],
  }[id]??[])]):[];
  return {row,id,title,haystack:phrase([title,row.flavor,...(row.aliases??[]),...nutrientWords].join(" "))};

});

export function searchSupplements(raw,options={}){
  const words=phrase(typeof raw==="string"?raw.slice(0,100):"").split(" ").filter(Boolean);
  if(!words.length&&!options.brand&&!options.kind)return [];
  const groups=new Map();
  for(const entry of index){
    if(options.brand&&entry.row.brand!==options.brand||options.kind&&entry.row.kind!==options.kind)continue;
    if(!words.every(word=>/^(men|women|60|210)$/.test(word)?entry.haystack.split(" ").includes(word):entry.haystack.includes(word)))continue;
    if(!groups.has(entry.id))groups.set(entry.id,{id:entry.id,title:entry.title,matches:[]});
    groups.get(entry.id).matches.push(entry.row);
  }
  const score=group=>words.filter(word=>phrase(group.title).includes(word)).length;
  return [...groups.values()].sort((a,b)=>score(b)-score(a))
    .map(group=>({...group,variants:index.filter(row=>row.id===group.id).map(item=>item.row)}));
}
export function catalogSupplementName(item){return [item.brand,item.product,item.flavor].join(" · ");}
const round=(n,places)=>Math.round((n+Number.EPSILON)*10**places)/10**places;
const ceilUpper=n=>Math.ceil(n*100-1e-10)/100;
export function catalogSupplementDose(item,rawAmount){
  const dose=item?.dose;
  if(!dose||!Number.isFinite(dose.count)||dose.count<=0)return null;
  const amount=parseNutritionNumber(rawAmount,dose.unit==="g"?5000:100);
  if(amount===null||amount<=0)return null;
  const micros=scaleMicroAmounts(dose.values,amount/dose.count);
  if(!Object.keys(micros).length)return null;
  return {amount,micros,unit:dose.unit};
}
export function catalogSupplementNutrition(item,unit,rawAmount,rawScoop){
  if(!item||(!item.per100&&!item.active)||!["grams","scoops"].includes(unit))return null;
  const amount=parseNutritionNumber(rawAmount,unit==="grams"?5000:100);
  if(amount===null||amount<=0)return null;
  const scoop=unit==="scoops"?parseNutritionNumber(rawScoop,500):1;
  if(scoop===null||scoop<=0)return null;
  const grams=round(amount*scoop,3);
  if(grams<=0||grams>5000)return null;
  const macros=zeros();
  if(item.per100)for(const key of macroNutrients){
    const value=item.per100[key]*grams/100;
    macros[key]=item.upper?.includes(key)?ceilUpper(value):round(value,2);
  }
  const active=item.active ? round(grams*item.active.grams/item.active.powderGrams,2) : undefined;
  return {grams,macros,active,upper:item.upper??[],unknown:!item.per100};
}
