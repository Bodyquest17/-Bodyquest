import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { arenaGuide } from "../lib/arenaGuide.mjs";
import { arenaGuideExpansion } from "../lib/arenaGuideExpansion.mjs";
const initialGuide=arenaGuide.filter(e=>!arenaGuideExpansion.some(extra=>extra.slug===e.slug));
import { getArenaMuscles, muscleLabels } from "../lib/arenaMuscles.mjs";
import { arenaGymTechnique, arenaGymAnatomyNotes, getArenaGymTechnique } from "../lib/arenaGymTechnique.mjs";

const source = readFileSync(new URL("../lib/arenaExercises.ts",import.meta.url),"utf8");
const { outputText } = ts.transpileModule(source,{
  compilerOptions:{ module:ts.ModuleKind.ES2022, target:ts.ScriptTarget.ES2022 },
});
const { starterExercises } = await import("data:text/javascript;base64,"+Buffer.from(outputText).toString("base64"));
const starterGym = starterExercises.filter(item=>item.category==="gym");
const guideGym = initialGuide.filter(item=>item.category==="Gym");

test("explains all 30 starter Gym exercises and all 10 Gym guides by their exact slugs",()=>{
  assert.equal(starterGym.length,30);
  assert.equal(guideGym.length,10);
  const expected = [...starterGym,...guideGym].map(item=>item.slug).sort();
  assert.deepEqual(Object.keys(arenaGymTechnique).sort(),expected);
  assert.equal(new Set(expected).size,expected.length);
  for (const slug of expected) assert.ok(getArenaGymTechnique(slug),slug);
  for (const invalid of ["bodyweight-01","constructor","__proto__","gym-31",null,undefined,123]) {
    assert.equal(getArenaGymTechnique(invalid),null);
  }
});

test("supplies three unique practical steps and a non-duplicated concise cue instead of the generic template",()=>{
  const text=[];
  for (const {slug,instructions} of [...starterGym,...guideGym]) {
    const {steps,cue}=getArenaGymTechnique(slug);
    assert.equal(steps.length,3,slug);
    for (const line of [...steps,cue]) {
      assert.equal(typeof line,"string",slug);
      assert.ok(line.length>=20&&line.length<=180,slug+" "+line);
      assert.doesNotMatch(line,/Beginne mit einer kontrollierten Ausgangsposition|Atme gleichmäßig und halte die Bewegung stabil/);
      assert.notEqual(line,instructions,slug);
      text.push(line);
    }
    assert.ok(Object.isFrozen(steps)&&Object.isFrozen(getArenaGymTechnique(slug)),slug);
  }
  assert.equal(new Set(text).size,160);
});

test("variant-specific cues cover equipment safety, different grips and anti-rotation",()=>{
  const words=(slug)=>getArenaGymTechnique(slug).steps.join(" ");
  assert.match(words("gym-02"),/Sicherheitsablagen.*Haken/);
  assert.match(words("gym-25"),/ober(er|en) Rücken|oberen Rücken/);
  assert.match(words("gym-16"),/Handflächen zueinander/);
  assert.match(words("gym-15"),/Handflächen beim Anheben nach oben/);
  assert.match(words("gym-22"),/unter den Sitz/);
  assert.match(words("gym-23"),/bäuchlings/);
  assert.match(words("gym-30"),/statt zum Zug zu drehen/);
  assert.match(getArenaGymTechnique("gym-30").cue,/Widerstand gegen Drehung/);
});

test("all Gym entries have anatomy zones and caveats are sourced without changing those zones",()=>{
  for (const {slug} of [...starterGym,...guideGym]) {
    const muscles=getArenaMuscles(slug);
    assert.ok(muscles.primary.length>0,slug);
    assert.ok([...muscles.primary,...muscles.secondary].every(zone=>Object.hasOwn(muscleLabels,zone)),slug);
    assert.ok(muscles.primary.every(zone=>!muscles.secondary.includes(zone)),slug);
  }
  for (const [slug,{note,source}] of Object.entries(arenaGymAnatomyNotes)) {
    assert.ok(getArenaGymTechnique(slug),slug);
    assert.ok(note.length>50,slug);
    const url=new URL(source);
    assert.equal(url.protocol,"https:");
    assert.equal(url.hostname,"pubmed.ncbi.nlm.nih.gov");
    assert.match(url.pathname,/^\/\d+\/$/);
  }
});
