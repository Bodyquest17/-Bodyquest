export const workoutCopyLimit=24;
export const workoutExerciseLimit=10;
const idPattern=/^[a-z0-9-]{8,64}$/i;
const amountPattern=/^(\d{1,3})(?:[–-](\d{1,3}))?(?: (Sekunden))?$/i;

export function savedArenaWorkoutsKey(owner) {
  return typeof owner==="string"&&idPattern.test(owner)?`bodyquest:saved-workout-copies:v1:${owner}`:null;
}

export function workoutRepGoal(value, timed) {
  if(typeof value!=="string") return null;
  const normalized=value.trim().replace(/\s*[–-]\s*/g,"–").replace(/\s*s(?:ekunden)?$/i," Sekunden");
  const match=amountPattern.exec(normalized);
  if(!match||Boolean(match[3])!==timed) return null;
  const low=Number(match[1]),high=Number(match[2]??match[1]);
  if(low<1||high<low||high>(timed?180:50)) return null;
  return `${low}${high>low?`–${high}`:""}${timed?" Sekunden":""}`;
}

// Gym core templates intentionally pair cable work with these existing mat exercises.
const gymCoreMatSlugs=new Set(["bodyweight-17","bodyweight-18","bodyweight-20","bodyweight-28"]);

export function validateWorkoutCopy(value,catalog) {
  if(!value||typeof value!=="object"||typeof value.id!=="string"||!idPattern.test(value.id) ||
    !["home","gym","calisthenics"].includes(value.place)||typeof value.name!=="string"||
    !Array.isArray(value.exercises)||value.exercises.length<1||value.exercises.length>workoutExerciseLimit) return null;
  const name=value.name.trim();
  if(!name||name.length>60||/[\u0000-\u001f\u007f]/.test(name)) return null;
  const index=new Map(catalog.map(item=>[item.slug,item]));
  const seen=new Set(), exercises=[];
  for(const entry of value.exercises){
    const original=index.get(entry?.slug);
    const category=value.place==="gym"?"gym":"bodyweight";
    const gymCoreMat=value.place==="gym"&&original?.category==="bodyweight"&&gymCoreMatSlugs.has(original.slug);
    if(!original||(original.category!==category&&!gymCoreMat)||seen.has(entry.slug)||!Number.isInteger(entry.sets)||entry.sets<1||entry.sets>8) return null;
    const reps=workoutRepGoal(entry.reps,/sekunden/i.test(original.reps));
    if(!reps)return null;
    exercises.push({slug:entry.slug,sets:entry.sets,reps});
    seen.add(entry.slug);
  }
  return {id:value.id,name,place:value.place,exercises};
}

export function readWorkoutCopies(raw,catalog) {
  if(typeof raw!=="string"||raw.length>48000) return [];
  try{
    const parsed=JSON.parse(raw);
    if(!Array.isArray(parsed)) return [];
    const seen=new Set(), copies=[];
    for(const entry of parsed.slice(0,workoutCopyLimit)){
      const copy=validateWorkoutCopy(entry,catalog);
      if(!copy||seen.has(copy.id)) continue;
      seen.add(copy.id);
      copies.push(copy);
    }
    return copies;
  }catch{return [];}
}

export function resolveWorkoutCopy(copy,catalog) {
  const clean=validateWorkoutCopy(copy,catalog);
  if(!clean)return [];
  const index=new Map(catalog.map(item=>[item.slug,item]));
  return clean.exercises.map(entry=>({...index.get(entry.slug),...entry}));
}
