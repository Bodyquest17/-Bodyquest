import { basicFoods } from "./healthFoodCatalog.mjs";
import { computeHealthPortion } from "./healthPortion.mjs";

const canonical = new Map(basicFoods.map(food => [food.name, food]));
export const normalizeMealText = value => String(value ?? "").toLowerCase().replace(/ß/g,"ss")
  .normalize("NFD").replace(/\p{M}/gu,"").replace(/[^a-z0-9., ]/g," ").replace(/\s+/g," ").trim();
const aliases = [
  ["Lachs, geräuchert","lachs","raucherlachs","raeucherlachs","smoked salmon"],
  ["Lachs, gegart","gegarter lachs","gebratener lachs"],
  ["Toastbrot","toast","sandwichbrot"], ["Frischkäse natur","frisch kase","frisch kaese","frischkase","frischkaese","cream cheese"],
  ["Gouda in Scheiben","kase","kaese","scheibenkase","scheibenkaese","gouda"], ["Hähnchenbrust, gegart","hahnchenbrust","haehnchenbrust","hahnchen","haehnchen","huhn","chicken"],
  ["Reis, gekocht","reis"], ["Nudeln, gekocht","nudeln","pasta"], ["Kartoffeln, gekocht","kartoffeln"],
  ["Ei, ganz","eier","ei","spiegelei"], ["Thunfisch im eigenen Saft","thunfisch","tuna"],
  ["Naturjoghurt, 1,5 %","joghurt"], ["Skyr natur","skyr"], ["Milch, 1,5 %","milch"],
];
const phraseRules = [["Lachs, geräuchert","smoked salmon"],["Frischkäse natur","frisch kase","frisch kaese","cream cheese"],
  ["Lachs, gegart","lachs gegart","gegarter lachs","gebratener lachs"],["Gouda in Scheiben","kase in scheiben","scheiben kase"]];
const defaultGrams = {"Lachs, geräuchert":40,"Gouda in Scheiben":20,"Frischkäse natur":15,"Toastbrot":25,
  "Hähnchenbrust, gegart":130,"Reis, gekocht":150,"Nudeln, gekocht":180,"Kartoffeln, gekocht":180,
  "Ei, ganz":55,"Thunfisch im eigenen Saft":100, "Brokkoli":120, "Apfel":150, "Banane":120,"Haferflocken":50,
  "Skyr natur":150,"Naturjoghurt, 1,5 %":150,"Milch, 1,5 %":200};
const unitWords = new Map([["ein",1],["eine",1],["eins",1],["zwei",2],["drei",3],["vier",4],["fuenf",5],["funf",5]]);
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const bounds = s => new RegExp(`(^|[^a-z0-9])(${escape(s)})(?=$|[^a-z0-9])`,"i");
const fullPhrase = s => normalizeMealText(s).replace(/[.,]/g," ").replace(/\s+/g," ").trim();
const ingredientRules = [
  ...phraseRules.flatMap(([name,...queries]) => queries.map(phrase => ({name,phrase,rank:3}))),
  ...aliases.flatMap(([name,...queries]) => queries.map(phrase => ({name,phrase,rank:1}))),
  ...basicFoods.flatMap(food => [
    {name:food.name,phrase:fullPhrase(food.name),rank:2},
    ...(food.aliases??[]).map(phrase => ({name:food.name,phrase:fullPhrase(phrase),rank:0})),
  ]),
].filter(rule => canonical.has(rule.name) && rule.phrase.length>1)
  .sort((a,b) => b.phrase.length-a.phrase.length || b.rank-a.rank)
  .map(rule => ({ ...rule, match: bounds(rule.phrase) }));
const mealsForSuggestions = [
  {label:"Lachs-Sandwich",input:"2 Lachs-Toast-Sandwiches mit Käse und Frischkäse",keys:["lachs toast sandwich","lachs sandwich","raucherlachs sandwich","raeucherlachs sandwich","toast lachs","sandwich lachs"], sandwich:true},
  {label:"Hähnchen mit Reis",input:"Hähnchenbrust mit Reis und Brokkoli",keys:["hahnchen reis","haehnchen reis","hahnchenbrust reis","chicken reis"]},
  {label:"Skyr mit Hafer",input:"Skyr mit Haferflocken und Banane",keys:["skyr hafer","skyr banane","skyr bowl"]},
  {label:"Pasta mit Thunfisch",input:"Nudeln mit Thunfisch und Tomate",keys:["pasta thunfisch","nudeln thunfisch","thunfisch pasta"]},
  {label:"Hummus-Wrap mit Gemüse",input:"Weizen-Wrap mit Hummus, rote Paprika und Gurke",keys:["hummus wrap","gemuse wrap","gemuese wrap","weizen wrap hummus"]},
  {label:"Kartoffeln mit Quark",input:"Kartoffeln mit Magerquark und Gurke",keys:["kartoffeln quark","kartoffeln krauterquark","kartoffeln kraeuterquark","pellkartoffeln quark"]},
  {label:"Porridge mit Apfel",input:"Haferflocken mit Milch und Apfel",keys:["porridge apfel","haferbrei apfel","oatmeal apfel"]},
  {label:"Reis-Tofu-Bowl",input:"Reis mit Räuchertofu und Brokkoli",keys:["reis tofu bowl","tofu reis","rauchertofu reis","raeuchertofu reis"]},
];
export const quickMealExamples = mealsForSuggestions.slice(0,4).map(({label,input})=>({label,input}));
const getCount = token => /^[0-9]+$/.test(token??"") ? Number(token) : unitWords.get(token)??1;

export function findQuickMealTemplates(value) {
  const clean=fullPhrase(String(value??"").slice(0,200));
  const raw=String(value??"").trim();
  // Keep the user's explicit ingredient list or weight, rather than replacing it with a preset.
  if (/[+,]/.test(raw)||/\b(?:gramm|g|ohne|und|dazu|mit)\b/.test(clean)) return [];
  if(clean.length<2) return [];
  const count=clean.match(/^(\d{1,2}|ein|eine|eins|zwei|drei|vier|funf|fuenf) (?:stuck |stueck )?/);
  const tokens=(count?clean.slice(count[0].length):clean).split(" ").filter(Boolean);
  if(!tokens.length||tokens.length>4||!tokens.every(token=>/^[a-z]{2,}$/.test(token))) return [];
  return mealsForSuggestions.filter(({keys,input,sandwich})=>
    (!count || (sandwich && getCount(count[1])>=1 && getCount(count[1])<=20))
    && clean!==fullPhrase(input)
    && keys.some(key=>{
      const words=key.split(" ");
      const used=new Set();
      return tokens.every(token=>{
        const i=words.findIndex((word,index)=>!used.has(index)&&word.startsWith(token));
        if(i<0) return false;
        used.add(i);return true;
      });
    }),
  ).slice(0,3).map(({label,input,sandwich})=>({label,input:count&&sandwich?input.replace(/^2 /,getCount(count[1])+" "):input}));
}
const gramsText = n => String(Math.round(n*10)/10);
const getTypicalGrams = name => defaultGrams[name] ?? canonical.get(name)?.portionGrams ?? 100;

export function suggestQuickMeal(value) {
  const clean = normalizeMealText(String(value??"").slice(0,200));
  const sandwich = /\bsandwich(?:es|s)?\b/.test(clean);
  const countWord = "(\\d{1,2}|ein|eine|eins|zwei|drei|vier|funf|fuenf)";
  const match = clean.match(new RegExp(`\\b${countWord}\\s*(?:stuck|stueck|sandwich(?:es|s)?)\\b`)) ??
    (sandwich ? clean.match(new RegExp(`^${countWord}\\s+(?!g\\b|gramm\\b)`)) : null);
  const portions = Math.min(20,Math.max(1,getCount(match?.[1])));
  let working = clean;
  const found = [];
  for(const {name,phrase,match} of ingredientRules){
    const hit = match.exec(working);
    if(!hit) continue;
    const start = hit.index + hit[1].length;
    const prefix = working.slice(0,start);
    const quantity = prefix.match(/(?:^|\s)(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:g|gramm)\s*$/);
    const sliceAmount = prefix.match(new RegExp(`(?:^|\\s)${countWord}\\s*scheiben?\\s*$`));
    const explicit = quantity ? Number(quantity[1].replace(",",".")) : sliceAmount
      ? getTypicalGrams(name)*getCount(sliceAmount[1]) : null;
    const grams = explicit ?? getTypicalGrams(name)*(sandwich ? portions*(canonical.get(name)?.category==="grain" && /toast/i.test(name) ? 2 : 1) : 1);
    const spanStart = quantity ? (quantity.index??start) : sliceAmount ? (sliceAmount.index??start) : start;
    if(grams>0 && grams<=5000 && !found.some(row=>row.food.name===name))
      found.push({food:canonical.get(name), grams:gramsText(grams), start});
    working=working.slice(0,spanStart)+" ".repeat(start+phrase.length-spanStart)+working.slice(start+phrase.length);
  }
  if(sandwich && found.length && !found.some(row=>row.food.category==="grain") && canonical.has("Toastbrot"))
    found.unshift({food:canonical.get("Toastbrot"),grams:gramsText(50*portions),start:-1});
  const rows = found.sort((a,b)=>a.start-b.start).map(({food,grams})=>({food,grams})).slice(0,12);
  const remainder = working.replace(/\b(?:und|mit|auf|dazu|etwas|ein|eine|einen|eins|zwei|drei|vier|funf|fuenf|stuck|stueck|sandwich(?:es|s)?|heute|gegessen|habe|ich|portionen?|aus|war|es|g|gramm)\b/g," ");
  return {rows,portions,unmatched:/[a-z]{3,}/.test(remainder)};
}

export function matchPhotoMeal(ingredients) {
  const rows = [];
  const unmatched = [];
  for(const item of Array.isArray(ingredients) ? ingredients.slice(0,12) : []){
    const guess = suggestQuickMeal(item?.name);
    const food = canonical.get(item?.name) ?? (guess.rows.length===1 && !guess.unmatched ? guess.rows[0].food : undefined);
    if (!food || !Number.isFinite(item.grams) || item.grams<1 || item.grams>5000) {
      if(typeof item?.name==="string") unmatched.push(item.name.slice(0,80));
      continue;
    }
    const previous=rows.find(row=>row.food.name===food.name);
    if(previous) previous.grams=gramsText(Math.min(5000,Number(previous.grams)+item.grams));
    else rows.push({food,grams:gramsText(item.grams)});
  }
  return {rows,unmatched};
}

export function totalQuickMeal(rows) {
  if(!Array.isArray(rows) || !rows.length || rows.length>12) return null;
  const sum={grams:0,kcal:0,protein:0,carbs:0,fat:0};
  for(const row of rows){
    const portion = computeHealthPortion(row.food, row.grams);
    if(!portion) return null;
    for(const key of Object.keys(sum)) sum[key]+=portion[key];
  }
  return Object.fromEntries(Object.entries(sum).map(([k,v])=>[k,Math.round(v*10)/10]));
}
