import {readFileSync} from "node:fs";
import {arenaGuide} from "../lib/arenaGuide.mjs";
import {getArenaMuscles} from "../lib/arenaMuscles.mjs";
import {getTechniqueClip} from "../lib/arenaTechniqueClips.mjs";

import {getArenaGymTechnique} from "../lib/arenaGymTechnique.mjs";

const source=readFileSync(new URL("../lib/arenaExercises.ts",import.meta.url),"utf8");
const start=source.indexOf("[",source.indexOf(" = ",source.indexOf("export const starterExercises")));
const workout=JSON.parse(source.slice(start,source.lastIndexOf("]")+1));
const byId=new Map();
for(const entry of [...workout,...arenaGuide]){
  if(byId.has(entry.slug)) throw new Error("Duplicate exercise slug: "+entry.slug);
  const clip=getTechniqueClip(entry.slug);
  const anatomy=getArenaMuscles(entry.slug);
  byId.set(entry.slug,{
    slug:entry.slug,
    name:entry.name,
    category:entry.category,
    technique:Boolean(getArenaGymTechnique(entry.slug)||entry.instructions?.trim()&&!/^Beginne mit einer kontrollierten Ausgangsposition\./.test(entry.instructions)),
    anatomy:Boolean(anatomy?.primary?.length),
    clip:Boolean(clip?.poses?.length===3&&clip?.cues?.length===3),
  });
}
const rows=[...byId.values()];
const totals={catalog:rows.length,goal:123,technique:rows.filter(r=>r.technique).length,anatomy:rows.filter(r=>r.anatomy).length,
  clip:rows.filter(r=>r.clip).length,complete:rows.filter(r=>r.technique&&r.anatomy&&r.clip).length};
const report={totals,incomplete:rows.filter(r=>!r.technique||!r.anatomy||!r.clip)};
console.log(JSON.stringify(report,null,2));
if(process.argv.includes("--release")&&(totals.catalog!==totals.goal||report.incomplete.length)) process.exitCode=1;
