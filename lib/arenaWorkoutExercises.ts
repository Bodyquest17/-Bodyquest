import { arenaGuide } from "./arenaGuide.mjs";
import { arenaNewGymGuides, gymWorkoutRoster } from "./arenaGymWorkoutRoster.mjs";
import { starterExercises, type Exercise } from "./arenaExercises";

const gymGuidesBySlug=new Map([...arenaGuide.filter(item=>item.category==="Gym"),...arenaNewGymGuides].map(item=>[item.slug,item]));
const additionalGymWorkouts=gymWorkoutRoster.flatMap(([slug,difficulty,sets,reps]):Exercise[]=>{
  const guide=gymGuidesBySlug.get(slug);
  if(!guide)return [];
  const {name,muscle,equipment,instructions,cue:safety}=guide;
  return [{slug,name,category:"gym",muscle,equipment,instructions,safety,difficulty,sets,reps}];
});
export const arenaWorkoutExercises: Exercise[]=[...starterExercises,...additionalGymWorkouts];
