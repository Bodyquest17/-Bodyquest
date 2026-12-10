import {validArenaUuid} from "./arena-completion-v2.mjs";
import {normalizeSetDigits,normalizeSetLog,repSuggestion} from "./arena-set-log.mjs";
import {sanitizeRestTimer} from "./restTimer.mjs";
import {arenaTimedBlockKind} from "./arena-energy.mjs";
import {workoutRepGoal} from "./savedArenaWorkouts.mjs";

const maxAge=24*60*60*1000;
// Bounded before parsing; a full catalog can now carry up to 20 set rows per exercise.
const maxInput=192*1024;
const plain=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
const own=(record,key)=>plain(record)&&Object.hasOwn(record,key)?record[key]:undefined;

export function arenaWorkoutDraftKey(ownerId) {
  return "bodyquest:arena-draft:v1:"+ownerId;
}

export function sanitizeArenaWorkoutDraft(input,catalog,now=Date.now()) {
  const empty={slugs:[],done:{},weights:{},targets:{},started:false};
  if(!plain(input)||!Array.isArray(input.slugs)) return empty;
  const available=new Map(catalog.map(item=>[item.slug,item]));
  const slugs=[...new Set(input.slugs.filter(slug=>typeof slug==="string"&&available.has(slug)))];
  const done={},weights={},targets={},times={},setLogs={};
  for(const slug of slugs) {
    const sets=own(input.done,slug);
    const kg=own(input.weights,slug);
    const seconds=own(input.times,slug);
    const original=available.get(slug);
    const target=own(input.targets,slug);
    const goalSets=own(target,"sets");
    const goalReps=workoutRepGoal(own(target,"reps"),/sekunden/i.test(original.reps??""));
    if(Number.isInteger(goalSets)&&goalSets>=1&&goalSets<=8&&goalReps&&(goalSets!==original.sets||goalReps!==original.reps)) {
      targets[slug]={sets:goalSets,reps:goalReps};
    }
    if(Number.isInteger(sets)&&sets>0&&sets<=20){
      done[slug]=sets;
      const log=normalizeSetLog(own(input.setLogs,slug),sets).map(row=>{
        if(!row||original.category==="gym"||row.weightKg===undefined)return row;
        return row.reps===null&&row.seconds===null?null:{reps:row.reps,seconds:row.seconds};
      });
      if(log.some(Boolean))setLogs[slug]=log;
    }
    if(arenaTimedBlockKind(original)&&Number.isInteger(seconds)&&seconds>=1&&seconds<=14400)times[slug]=seconds;
    if(available.get(slug)?.category==="gym"&&typeof kg==="string"&&/^(?:\d{1,4})(?:\.\d{1,2})?$/.test(kg)&&Number(kg)<=1000)weights[slug]=kg;
  }
  const started=slugs.length>0&&input.started===true;
  const rest=started?sanitizeRestTimer(input.rest,now):null;
  const guidedSlug=started&&slugs.includes(input.guidedSlug)?input.guidedSlug:null;
  const pendingExercise=started&&plain(input.pending)&&slugs.includes(input.pending.slug)?available.get(input.pending.slug):null;
  const pendingReps=pendingExercise&&typeof input.pending.reps==="string"?normalizeSetDigits(input.pending.reps).trim():"";
  const pending=pendingExercise&&["gym","bodyweight","calisthenics"].includes(pendingExercise.category)
    &&repSuggestion(pendingExercise.reps)!==null&&(done[pendingExercise.slug]??0)<20
    ? {slug:pendingExercise.slug,reps:/^\d{0,3}$/.test(pendingReps)?pendingReps:""} : null;
  return {slugs,done,weights,targets,...(started&&validArenaUuid(input.workoutId)?{workoutId:input.workoutId}:{}),...(guidedSlug?{guidedSlug}:{}),...(pending?{pending}:{}),...(Object.keys(times).length?{times}:{}),...(Object.keys(setLogs).length?{setLogs}:{}),started,...(rest?{rest}:{})};
}

export function restoreArenaWorkoutDraft(raw,catalog,now=Date.now()) {
  if(typeof raw!=="string"||raw.length>maxInput)return null;
  try {
    const data=JSON.parse(raw);
    if(!plain(data)||data.v!==1||!Number.isFinite(data.savedAt)||data.savedAt>now||data.savedAt<now-maxAge)return null;
    const input=sanitizeArenaWorkoutDraft(data,catalog,now);
    return input.slugs.length?input:null;
  } catch{return null}
}

export function arenaDurableDraftKey(ownerId) {
  return typeof ownerId==="string"&&/^[a-zA-Z0-9_-]{1,128}$/.test(ownerId)
    ? "bodyquest:arena-draft:v2:"+ownerId : null;
}

export function restoreArenaDurableDraft(raw,ownerId,catalog,now=Date.now()) {
  if(!arenaDurableDraftKey(ownerId)||typeof raw!=="string"||raw.length>384*1024)return null;
  try {
    const data=JSON.parse(raw);
    if(!plain(data)||data.v!==2||data.owner!==ownerId)return null;
    const input=sanitizeArenaWorkoutDraft(data,catalog,now);
    return input.slugs.length?input:null;
  } catch{return null}
}
