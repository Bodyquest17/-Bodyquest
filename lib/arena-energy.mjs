import {canEstimateWorkout,workoutEstimates} from "./workout-activity.mjs";

const homePlans=new Set(["home-start","home-express","home-upper","home-legs","home-glute-core","home-legs-foundation"]);
const guidePlans=Object.freeze({
  "cardio-bike":{kind:"bikeLight",label:"bei ungefähr 50 Watt"},
});
const specificExerciseRates=Object.freeze({
  weightedSquatHinge:{met:5,code:"02052",label:"Kniebeugen/Kreuzheben mit Gewicht"},
  lightCore:{met:2.8,code:"02024",label:"leichte Rumpfübungen"},
  moderateCalisthenics:{met:3.8,code:"02022",label:"moderate Eigengewichtsübungen"},
});
const generalLabels={strength:"allgemeines Krafttraining",bodyweight:"allgemeines Training mit Eigengewicht",bikeLight:"Ergometer um 50 Watt",bikeModerate:"Ergometer um 90–100 Watt"};
export function arenaEnergyRateLabel(kind){
  return typeof kind==="string"&&Object.hasOwn(specificExerciseRates,kind)?specificExerciseRates[kind].label:
    typeof kind==="string"&&Object.hasOwn(generalLabels,kind)?generalLabels[kind]:null;
}
export function workoutBlockEnergy(kind,age,weight,seconds){
  if(typeof kind!=="string"||!canEstimateWorkout(age,weight)||!Number.isInteger(seconds)||seconds<1||seconds>14400)return null;
  const rate=Object.hasOwn(specificExerciseRates,kind)?specificExerciseRates[kind]:Object.hasOwn(workoutEstimates,kind)?workoutEstimates[kind]:null;
  return rate ? (rate.met-1)*weight*seconds/3600 : null;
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
  if(exercise?.category==="gym"&&["gym-24","gym-25","gym-26"].includes(exercise.slug))return "weightedSquatHinge";
  if(exercise?.category==="bodyweight"&&["bodyweight-16","bodyweight-17","bodyweight-20","bodyweight-21"].includes(exercise.slug))return "lightCore";
  if(exercise?.category==="bodyweight"&&["bodyweight-03","bodyweight-04","bodyweight-08","bodyweight-09"].includes(exercise.slug))return "moderateCalisthenics";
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
