import { readFileSync } from "node:fs";
import ts from "typescript";
const compile=source=>ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}}).outputText;
const asModule=source=>"data:text/javascript;base64,"+Buffer.from(compile(source)).toString("base64");
const lib=file=>new URL("../../lib/"+file,import.meta.url);
const read=file=>readFileSync(lib(file),"utf8");
export const {arenaWorkoutExercises}=await import(asModule(read("arenaWorkoutExercises.ts")
  .replace('"./arenaExercises"',JSON.stringify(asModule(read("arenaExercises.ts"))))
  .replace(/"\.\/(arenaGuide|arenaGymWorkoutRoster)\.mjs"/g,(_,name)=>JSON.stringify(lib(name+".mjs").href))));
