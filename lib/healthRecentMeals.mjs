import {scaleFoodMicroParts} from "./daily-micros.mjs";
const types = ["Frühstück","Mittagessen","Abendessen","Snacks"];
const nutrients = ["kcal","protein","carbs","fat"];
const fmt = new Intl.NumberFormat("de-DE",{maximumFractionDigits:1});

function validMeal(meal) {
  return !!meal && typeof meal.id==="string" && !!meal.id && typeof meal.name==="string" && !!meal.name.trim()
    && typeof meal.amount==="string" && types.includes(meal.type)
    && nutrients.every(k=>Number.isFinite(meal[k])&&meal[k]>=0&&meal[k]<=100000);
}

// The existing diary predates account ownership. Never surface unowned legacy entries here.
export function recentMeals(days,ownerId) {
  if(typeof ownerId!=="string"||!ownerId) return [];
  const found=[];
  const names=new Set();
  for(const meals of days) {
    if(!Array.isArray(meals)) continue;
    for(let i=meals.length-1;i>=0;i--){
      const meal=meals[i];
      if(meal?.ownerId!==ownerId || !validMeal(meal)) continue;
      const name=meal.name.trim().toLocaleLowerCase("de-DE").replace(/\s+/g," ");
      if(names.has(name)) continue;
      names.add(name);found.push(meal);
      if(found.length===4) return found;
    }
  }
  return found;
}

export function recentMealGrams(amount) {
  if(typeof amount!=="string") return null;
  const hit=amount.trim().match(/^(?:ca\.\s*)?(\d{1,4}|\d{1,2}\.\d{3})(?:,(\d{1,3}))?\s*g$/i);
  if(!hit) return null;
  const grams=Number(hit[1].replace(".","")+(hit[2]?"."+hit[2]:""));
  return grams>=1&&grams<=60000 ? grams : null;
}

export function scaleRecentMeal(meal,entered) {
  if(!validMeal(meal)||typeof entered!=="string") return null;
  const original=recentMealGrams(meal.amount);
  const cleaned=entered.trim().replace(",",".");
  if(!/^\d{1,5}(?:\.\d{1,3})?$/.test(cleaned)) return null;
  const amount=Number(cleaned);
  if(original===null ? ![0.5,1,1.5,2].includes(amount) : amount<1||amount>60000) return null;
  const ratio=original===null?amount:amount/original;
  const values=Object.fromEntries(nutrients.map(k=>[k,Math.round(meal[k]*ratio*10)/10]));
  if(Object.values(values).some(v=>!Number.isFinite(v)||v>100000)) return null;
  const foodMicroParts=scaleFoodMicroParts(meal.foodMicroParts,ratio);
  return {name:meal.name, type:meal.type, ...values, ...(foodMicroParts.length?{foodMicroParts}:{}),
    amount:ratio===1?meal.amount:original===null
      ? fmt.format(amount)+" × ("+(meal.amount||"letzte Portion")+")"
      : "ca. "+fmt.format(amount)+" g"};
}
