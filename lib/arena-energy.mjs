import {canEstimateWorkout,workoutEstimates} from "./workout-activity.mjs";

const homePlans=new Set(["home-start","home-express","home-upper","home-legs","home-glute-core","home-legs-foundation"]);
const guidePlans=Object.freeze({
  "cardio-bike":{kind:"bikeLight",label:"bei ungefähr 50 Watt"},
});
export function workoutBlockEnergy(kind,age,weight,seconds){
  if(typeof kind!=="string"||!Object.hasOwn(workoutEstimates,kind)||!canEstimateWorkout(age,weight)
    ||!Number.isInteger(seconds)||seconds<1||seconds>14400)return null;
  return (workoutEstimates[kind].met-1)*weight*seconds/3600;
}
export function arenaEnergyForecast(plan,age,weight){
  let kind,label,min,max;
  if(plan?.place==="gym"||plan?.place==="home"&&homePlans.has(plan.id)){
    if(!Array.isArray(plan.minutes)||plan.minutes.length!==2)return null;
    [min,max]=plan.minutes.map(minutes=>minutes*60);
    kind=plan.place==="gym"?"strength":"bodyweight";
    label=kind==="strength"?"mit dem Richtwert für allgemeines Krafttraining":"mit dem Richtwert für Körpergewichtstraining";
  }else if(typeof plan?.id==="string"&&Object.hasOwn(guidePlans,plan.id)&&Array.isArray(plan.steps)){
    ({kind,label}=guidePlans[plan.id]);
    min=max=plan.steps.reduce((sum,step)=>sum+step.seconds,0);
  }else return null;
  if(min>max)return null;
  const low=workoutBlockEnergy(kind,age,weight,min),high=workoutBlockEnergy(kind,age,weight,max);
  return low===null||high===null?null:{low:Math.round(low),high:Math.round(high),label};
}
export function arenaTimedBlockKind(exercise){
  if(exercise?.category==="gym"&&/^gym-\d+$/.test(exercise.slug))return "strength";
  if(exercise?.category==="bodyweight"&&/^bodyweight-(0[1-9]|1\d|2[01])$/.test(exercise.slug))return "bodyweight";
  return null;
}
export function arenaTimedEnergy(exercises,done,times,age,weight){
  let value=0,covered=0,total=0,seconds=0;
  for(const exercise of exercises){
    if(!(done?.[exercise.slug]>0))continue;
    total++;
    const duration=times?.[exercise.slug];
    const net=workoutBlockEnergy(arenaTimedBlockKind(exercise),age,weight,duration);
    if(net===null)continue;
    covered++;value+=net;seconds+=duration;
  }
  return {kcal:covered&&seconds<=14400?Math.round(value):null,covered,total,overlong:seconds>14400};
}
