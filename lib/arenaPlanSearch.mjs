const aliases=[
  [/\b(?:abs|abdominals|sixpack|six pack|bauchmuskeln?)\b/g,"bauch"],
  [/\b(?:glutes?|gesass|gesassmuskeln?|po)\b/g,"gesass"],
  [/\b(?:legs?|beintraining|beintag|beine?)\b/g,"bein"],
  [/\b(?:back|ruckentraining|ruckentag)\b/g,"rucken"],
  [/\b(?:chest|brusttraining|brusttag)\b/g,"brust"],
  [/\b(?:anfaenger|anfanger|beginner|debutant)\b/g,"einstieg"],
  [/\b(?:upper body|upper-body)\b/g,"oberkorper"],
  [/\b(?:lower body|lower-body)\b/g,"unterkorper"],
  [/\b(?:full body|full-body)\b/g,"ganzkorper"],
  [/\b(?:dumbbells?|kurzhanteln?)\b/g,"kurzhantel"],
  [/\b(?:no jumps?|no jumping|without jumping|ohne springen)\b/g,"ohne sprunge"],
  [/\b(?:cool down|cooldown)\b/g,"cool down"],
];
const simple=text=>text.toLowerCase().replace(/ß/g,"ss").replace(/([aou])e/g,"$1").normalize("NFD")
  .replace(/\p{M}/gu,"").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const normalized=text=>aliases.reduce((key,[pattern,to])=>key.replace(pattern,to),simple(text));
// Query-only phrases: find abdominal and trunk plans without rewriting catalog text.
const normalizeQuery=text=>normalized(text).replace(/\b(?:bauch(?:muskel)? ?training|bauch(?:muskel)? ?workout|rumpf(?:muskel)? ?training|rumpf ?workout|core(?: ?(?:training|workout))?)\b/g,"bauch");

export function makeArenaPlanSearchIndex(items,searchFields){
  return items.map(item=>({item,words:normalized(searchFields(item).filter(part=>typeof part==="string").join(" "))}));
}
export function searchArenaPlans(index,input){
  const words=typeof input==="string"?normalizeQuery(input.slice(0,100)).split(/\s+/).filter(Boolean):[];
  return index.filter(row=>words.every(word=>row.words.includes(word))).map(row=>row.item);
}


// Use the plan author's explicit difficulty, not the name, duration, or exercise aliases.
export function isArenaStarterPlan(plan){
  return plan?.level==="Einstieg"||plan?.level==="Sanft";
}
