const record=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const slugPattern=/^[a-z0-9][a-z0-9-]{0,95}$/;
export const validArenaUuid=x=>typeof x==="string"&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(x);
const boundedInt=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;
const safeWeight=value=>typeof value==="number"&&Number.isFinite(value)&&value>=0&&value<=1000&&/^\d{1,4}(?:\.\d{1,2})?$/.test(String(value));
const own=(x,k)=>record(x)&&Object.hasOwn(x,k)?x[k]:undefined;

function observations(row){
  if(!record(row))return {};
  return {
    ...(boundedInt(row.reps,1,100)?{reps:row.reps}:{}),
    ...(safeWeight(row.weight_kg)?{weight_kg:row.weight_kg}:{}),
    ...(boundedInt(row.seconds,1,14400)?{seconds:row.seconds}:{}),
  };
}
export function normalizeArenaSetDetails(value){
  if(!Array.isArray(value)||!boundedInt(value.length,1,250))return null;
  const seen=new Set(), exercises=[];
  for(const item of value){
    if(!record(item)||typeof item.slug!=="string"||!slugPattern.test(item.slug)||seen.has(item.slug)||
       !Array.isArray(item.sets)||!boundedInt(item.sets.length,1,20)||Object.keys(item).some(k=>k!=="slug"&&k!=="sets"))return null;
    const sets=[];
    for(const row of item.sets){
      if(!record(row))return null;
      const clean=observations(row);
      if(Object.keys(row).some(key=>!Object.hasOwn(clean,key)))return null;
      sets.push(clean);
    }
    seen.add(item.slug);exercises.push({slug:item.slug,sets});
  }
  return exercises;
}
export function buildArenaSetDetails(draft){
  if(!record(draft)||!Array.isArray(draft.slugs)||!boundedInt(draft.slugs.length,1,250))return null;
  const elements=[];
  for(const slug of draft.slugs){
    if(typeof slug!=="string"||!slugPattern.test(slug))return null;
    const count=own(draft.done,slug);
    if(count==null||count===0)continue;
    if(!boundedInt(count,1,20))return null;
    const log=own(draft.setLogs,slug);
    const sets=Array.from({length:count},(_,i)=>{
      const row=Array.isArray(log)?log[i]:null;
      // Do not fill anything from plan targets, pending reps, or the general weight input.
      return observations(record(row)?{reps:row.reps,weight_kg:row.weightKg,seconds:row.seconds}:null);
    });
    elements.push({slug,sets});
  }
  return normalizeArenaSetDetails(elements);
}
export function newArenaCompletionAttempt(owner,workoutId,draft){
  if(!validArenaUuid(owner)||!validArenaUuid(workoutId)||!record(draft)||draft.workoutId!==workoutId)return null;
  const exercises=buildArenaSetDetails(draft);
  // One UUID per newly started v2 workout, also used as its idempotency key.
  return exercises?{format:2,owner,workoutId,key:workoutId,exercises}:null;
}
export function readArenaCompletionAttempt(raw,owner,workoutId){
  if(typeof raw!=="string"||raw.length>384*1024||!validArenaUuid(owner)||!validArenaUuid(workoutId))return null;
  try {
    const draft=JSON.parse(raw);
    if(!record(draft)||draft.v!==2||draft.owner!==owner||draft.workoutId!==workoutId)return null;
    const entry=draft.completionAttempt;
    if(!record(entry)||entry.format!==2||entry.owner!==owner||entry.workoutId!==workoutId||entry.key!==workoutId)return null;
    const exercises=normalizeArenaSetDetails(entry.exercises);
    const draftExercises=buildArenaSetDetails(draft);
    return exercises&&JSON.stringify(exercises)===JSON.stringify(draftExercises)
      ? {format:2,owner,workoutId,key:workoutId,exercises}:null;
  }catch{return null;}
}
export function prepareArenaCompletionDraft(raw,owner,workoutId,draft){
  if(typeof raw!=="string"||raw.length>384*1024)return null;
  try {
    const prior=JSON.parse(raw);
    if(!record(prior)||prior.v!==2||prior.owner!==owner||prior.workoutId!==workoutId)return null;
    if(Object.hasOwn(prior,"completionAttempt")){
      const existing=readArenaCompletionAttempt(raw,owner,workoutId);
      return existing?{attempt:existing,storage:raw}:null;
    }
    const attempt=newArenaCompletionAttempt(owner,workoutId,draft);
    return attempt?{attempt,storage:JSON.stringify({...draft,v:2,owner,completionAttempt:attempt})}:null;
  }catch{return null;}
}
export function canClearArenaCompletion(receipt,attempt,currentOwner,currentStorage){
  if(!record(receipt)||!record(attempt)||currentOwner!==attempt.owner||!validArenaUuid(currentOwner)||
     receipt.saved!==true||receipt.detail_version!==2||receipt.owner_id!==currentOwner||receipt.attempt_id!==attempt.key||
     !validArenaUuid(receipt.session_id)||receipt.id!==receipt.session_id||
     typeof receipt.completed_at!=="string"||!Number.isFinite(Date.parse(receipt.completed_at))||
     receipt.xp_awarded!==0)return false;
  const stored=readArenaCompletionAttempt(currentStorage,currentOwner,attempt.workoutId);
  return stored!==null&&JSON.stringify(stored)===JSON.stringify(attempt)&&
    receipt.exercise_count===stored.exercises.length&&receipt.set_count===stored.exercises.reduce((total,x)=>total+x.sets.length,0);
}
export function ownArenaHistoryDetails(row,owner){
  if(!validArenaUuid(owner)||!record(row)||row.user_id!==owner)return null;
  const details=normalizeArenaSetDetails(row.set_details);
  return details&&details.length===row.exercise_count?details:null;
}

export function findArenaCompletionAttempt(raw,owner){
  if(typeof raw!=="string"||raw.length>384*1024)return null;
  try {return readArenaCompletionAttempt(raw,owner,JSON.parse(raw)?.workoutId);} catch {return null;}
}
