const maxAge=24*60*60*1000;
const maxInput=16_384;
const plain=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
const own=(record,key)=>plain(record)&&Object.hasOwn(record,key)?record[key]:undefined;

export function arenaWorkoutDraftKey(ownerId) {
  return "bodyquest:arena-draft:v1:"+ownerId;
}

export function sanitizeArenaWorkoutDraft(input,catalog) {
  const empty={slugs:[],done:{},weights:{},started:false};
  if(!plain(input)||!Array.isArray(input.slugs)) return empty;
  const available=new Map(catalog.map(item=>[item.slug,item]));
  const slugs=[...new Set(input.slugs.filter(slug=>typeof slug==="string"&&available.has(slug)))];
  const done={},weights={};
  for(const slug of slugs) {
    const sets=own(input.done,slug);
    const kg=own(input.weights,slug);
    if(Number.isInteger(sets)&&sets>0&&sets<=20)done[slug]=sets;
    if(available.get(slug)?.category==="gym"&&typeof kg==="string"&&/^(?:\d{1,4})(?:\.\d{1,2})?$/.test(kg)&&Number(kg)<=1000)weights[slug]=kg;
  }
  return {slugs,done,weights,started:slugs.length>0&&input.started===true};
}

export function restoreArenaWorkoutDraft(raw,catalog,now=Date.now()) {
  if(typeof raw!=="string"||raw.length>maxInput)return null;
  try {
    const data=JSON.parse(raw);
    if(!plain(data)||data.v!==1||!Number.isFinite(data.savedAt)||data.savedAt>now||data.savedAt<now-maxAge)return null;
    const input=sanitizeArenaWorkoutDraft(data,catalog);
    return input.slugs.length?input:null;
  } catch{return null}
}
