// Canonical label units, independent of food macros. Missing quantities remain absent.
export const microGroups = Object.freeze({vitamins:"Vitamine",minerals:"Mineralstoffe",trace:"Spurenelemente",other:"Weitere Inhaltsstoffe"});
const row=(label,unit,group)=>({label,unit,group});
export const micronutrients = Object.freeze({
  a:row("Vitamin A","µg RE","vitamins"), b1:row("Vitamin B1","mg","vitamins"), b2:row("Vitamin B2","mg","vitamins"),
  b3:row("Niacin (B3)","mg NE","vitamins"), b5:row("Pantothensäure (B5)","mg","vitamins"), b6:row("Vitamin B6","mg","vitamins"),
  b7:row("Biotin (B7)","µg","vitamins"), b9:row("Folsäure (B9)","µg","vitamins"), b12:row("Vitamin B12","µg","vitamins"),
  c:row("Vitamin C","mg","vitamins"), d:row("Vitamin D (D2/D3)","µg","vitamins"), e:row("Vitamin E","mg α-TE","vitamins"), k:row("Vitamin K (K1/K2)","µg","vitamins"),
  calcium:row("Calcium","mg","minerals"), magnesium:row("Magnesium","mg","minerals"), potassium:row("Kalium","mg","minerals"),
  sodium:row("Natrium","mg","minerals"), phosphorus:row("Phosphor","mg","minerals"), chloride:row("Chlorid","mg","minerals"),
  iron:row("Eisen","mg","trace"), zinc:row("Zink","mg","trace"), selenium:row("Selen","µg","trace"), iodine:row("Jod","µg","trace"),
  copper:row("Kupfer","mg","trace"), manganese:row("Mangan","mg","trace"), chromium:row("Chrom","µg","trace"),
  molybdenum:row("Molybdän","µg","trace"), fluoride:row("Fluorid","mg","trace"),
  omega3:row("Omega-3 gesamt","mg","other"), epa:row("davon EPA","mg","other"), dha:row("davon DHA","mg","other"),
  lutein:row("Lutein","mg","other"), q10:row("Coenzym Q10","mg","other"),
  glycine:row("Glycin","mg","other"), taurine:row("Taurin","mg","other"), coconutPowder:row("Kokosnusswasserpulver","mg","other"),
});
const keys=Object.keys(micronutrients);
const round=n=>Math.round((n+Number.EPSILON)*1e6)/1e6;
const valid=(n)=>typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=1e7;
export function parseMicroAmounts(raw){
  const out={};
  if(!raw||typeof raw!=="object"||Array.isArray(raw))return out;
  for(const key of keys)if(Object.hasOwn(raw,key)&&valid(raw[key]))out[key]=round(raw[key]);
  return out;
}
export function scaleMicroAmounts(raw,factor){
  if(!valid(factor)||factor===0)return {};
  const out={};
  for(const [key,value] of Object.entries(parseMicroAmounts(raw))){
    const scaled=round(value*factor);
    if(valid(scaled))out[key]=scaled;
  }
  return out;
}
export function totalSupplementMicros(entries){
  const totals={};let withLabel=0;
  for(const entry of entries){
    const amounts=parseMicroAmounts(entry?.micros);
    if(Object.keys(amounts).length)withLabel++;
    for(const [key,value] of Object.entries(amounts))totals[key]=round((totals[key]??0)+value);
  }
  return {totals,withLabel,withoutLabel:entries.length-withLabel};
}
export function describeMicroAmounts(raw){
  const values=parseMicroAmounts(raw);
  return keys.filter(key=>Object.hasOwn(values,key)).map(key=>({id:key,...micronutrients[key],amount:values[key]}));
}
export function parseManualMicros(raw){
  if(!raw||typeof raw!=="object"||Array.isArray(raw))return {};
  const values={};
  for(const key of keys){
    if(typeof raw[key]!=="string"||!raw[key].trim())continue;
    const value=raw[key].trim();
    if(!/^\d{1,5}(?:[.,]\d{1,3})?$/.test(value))return null;
    values[key]=Number(value.replace(",","."));
  }
  return values;
}
