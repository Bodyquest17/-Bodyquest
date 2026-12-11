import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync,statSync } from "node:fs";
import ts from "typescript";
import { arenaWorkoutExercises } from "./helpers/arena-workout-test-catalog.mjs";
import { arenaGuide } from "../lib/arenaGuide.mjs";

test("Arena video inventory counts only unique, mapped and playable real recordings",t=>{
 const file=new URL("../components/ArenaTechniqueVideo.tsx",import.meta.url);
 const code=ts.createSourceFile(file.pathname,readFileSync(file,"utf8"),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
 const map=code.statements.filter(ts.isVariableStatement).flatMap(n=>[...n.declarationList.declarations]).find(n=>n.name.getText(code)==="clips");
 assert(map && ts.isNewExpression(map.initializer) && ts.isArrayLiteralExpression(map.initializer.arguments[0]));
 const known=new Set([...arenaWorkoutExercises,...arenaGuide].map(x=>x.slug));
 const usedIds=new Set(),usedVideos=new Set(),usedPosters=new Set();
 const recordedIds=new Set();
 for(const entry of map.initializer.arguments[0].elements){
  assert(ts.isArrayLiteralExpression(entry)&&entry.elements.length===2);
  const [id,clip]=entry.elements;
  assert(ts.isStringLiteral(id)&&ts.isObjectLiteralExpression(clip));
  assert(known.has(id.text),`Unknown exercise ${id.text}`);
  assert(!usedIds.has(id.text),`Duplicate exercise ${id.text}`);
  usedIds.add(id.text);
  const get=key=>clip.properties.find(p=>ts.isPropertyAssignment(p)&&p.name.getText(code)===key)?.initializer;
  const string=key=>{const value=get(key);assert(value&&ts.isStringLiteral(value),`${id.text} missing ${key}`);return value.text;};
  for(const [key,ext,seen] of [["src","mp4",usedVideos],["poster","webp",usedPosters]]){
   const path=string(key);
   assert.match(path,new RegExp(`^/arena-media/[a-z0-9-]+[.]${ext}$`));
   assert(!seen.has(path),`Duplicate ${key} ${path}`);seen.add(path);
   assert(statSync(new URL("../public"+path,import.meta.url)).size>0);
  }
  const kind=string("kind");
  assert(["recorded","generated"].includes(kind));
  if(kind==="recorded"){
   recordedIds.add(id.text);
   assert(string("author").trim());
   if(get("source")||get("licenseUrl")||get("license")){
    assert.match(string("source"),/^https:\/\//);assert.match(string("licenseUrl"),/^https:\/\//);assert(string("license").trim());
    if(string("author")==="Your Move"){
     assert.equal(string("source"),"https://ymove.app/exercise-api");
     assert.equal(string("creditLabel"),"Exercise video by Your Move");
     assert.equal(string("licenseUrl"),"https://ymove.app/free-exercise-videos");
    }
   }else assert.equal(id.text,"gym-01","Only the CDC clip uses the dedicated attribution notice");
  }
 }
 assert(recordedIds.size>=43,"Do not accidentally remove an existing recording");
 t.diagnostic(`${recordedIds.size} real recordings / ${known.size} unique exercises; ${known.size-recordedIds.size} still need a real recording; ${usedIds.size-recordedIds.size} separately identified AI demonstrations.`);
});
