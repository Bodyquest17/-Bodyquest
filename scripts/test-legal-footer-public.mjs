import assert from "node:assert/strict";
const origin = process.env.BODYQUEST_TEST_ORIGIN ?? "http://127.0.0.1:3040";
for(const path of ["/","/registrieren","/login"]){
  const res=await fetch(origin+path,{redirect:"manual"});
  assert.equal(res.status,200,path);
  assert.doesNotMatch(await res.text(),/data-bodyquest-legal-footer|href="\/rechtliches\//,path);
}
for(const name of ["impressum","datenschutz","agb","widerruf","newsletter","unbekannt"]){
  const res=await fetch(origin+"/rechtliches/"+name,{redirect:"manual"});
  assert.equal(res.status,404,name);
}
console.log("BodyQuest public entry/auth pages remain reachable; inactive legal slots have no links and yield 404 directly.");
