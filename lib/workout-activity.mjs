// 2024 Adult Compendium, ages 19–59. MET ratings are population averages.
export const workoutEstimates=Object.freeze({
  strength:{code:"02054",met:3.5,label:"Krafttraining, mehrere Übungen (8–15 Wdh.)"},
  bodyweight:{code:"02056",met:3,label:"Training mit Körpergewicht, allgemein"},
  bikeLight:{code:"01214",met:4,label:"Ergometer, etwa 50 Watt"},
  bikeModerate:{code:"01220",met:6,label:"Ergometer, etwa 90–100 Watt"},
});
export const workoutEstimateSource="https://pacompendium.com/wp-content/uploads/2024/01/2024-adult-compendium-tracking-guide_1-2024.pdf";
export const maxWorkoutEntries=8;
export function canEstimateWorkout(age,weight){
  return Number.isInteger(age)&&age>=19&&age<=59&&Number.isFinite(weight)&&weight>=30&&weight<=300;
}
export function estimateWorkout(kind,age,weight,minutes){
  if(typeof kind!=="string"||!Object.hasOwn(workoutEstimates,kind)||!canEstimateWorkout(age,weight)||
    !Number.isInteger(minutes)||minutes<1||minutes>240)return null;
  // Net approximate kcal above rest: 1 MET ≈ 1 kcal per kg per hour.
  return Math.round((workoutEstimates[kind].met-1)*weight*minutes/60);
}
export function workoutStorageKey(owner,day){
  return typeof owner==="string"&&/^[a-zA-Z0-9_-]{1,128}$/.test(owner)&&typeof day==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(day)
    ? "bodyquest-workout-activity:v1:"+owner+":"+day:null;
}
export function readWorkoutActivity(raw){
  const items=[];
  const seen=new Set();
  let total=0;
  if(Array.isArray(raw?.items))for(const item of raw.items.slice(0,maxWorkoutEntries)){
    if(!item||typeof item.id!=="string"||!/^[-a-zA-Z0-9]{1,64}$/.test(item.id)||seen.has(item.id)
      ||!Object.hasOwn(workoutEstimates,item.kind)||!Number.isInteger(item.minutes)||item.minutes<1||item.minutes>240
      ||!Number.isInteger(item.kcal)||item.kcal<1||item.kcal>2000
      ||!(item.overlap===null||Number.isInteger(item.overlap)&&item.overlap>=0&&item.overlap<=200000)
      ||total+item.kcal>2000)continue;
    items.push({id:item.id,kind:item.kind,minutes:item.minutes,kcal:item.kcal,overlap:item.overlap});
    seen.add(item.id);total+=item.kcal;
  }
  return {items,reflow:raw?.reflow===true};
}
