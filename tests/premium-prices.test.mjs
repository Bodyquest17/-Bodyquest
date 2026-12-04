import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("../lib/premiumPlans.ts",import.meta.url),"utf8");
const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}});
const {PREMIUM_PLANS,PREMIUM_LEVEL,formatPremiumPrice,matchesPremiumPlans}=await import("data:text/javascript;base64,"+Buffer.from(outputText).toString("base64"));

test("stores the three confirmed total euro prices exactly in cents and Level 6",()=>{
  assert.equal(PREMIUM_LEVEL,6);
  assert.deepEqual(PREMIUM_PLANS.map(({months,amountCents})=>[months,amountCents]),[[3,9999],[6,34999],[12,49999]]);
  assert.equal(formatPremiumPrice(34999).replace(/\s/gu," "),"349,99 €");
});
test("rejects older or incomplete server plan tables",()=>{
  assert.equal(matchesPremiumPlans([{months:3,amount_cents:9999},{months:6,amount_cents:34999},{months:12,amount_cents:49999}]), true);
  assert.equal(matchesPremiumPlans([{months:3,amount_cents:1999},{months:6,amount_cents:34999},{months:12,amount_cents:49999}]), false);
  assert.equal(matchesPremiumPlans([]),false);
});
