import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("../lib/premiumPlans.ts",import.meta.url),"utf8");
const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}});
const {PREMIUM_PLANS,PREMIUM_LEVEL,formatPremiumPrice,matchesPremiumPlans}=await import("data:text/javascript;base64,"+Buffer.from(outputText).toString("base64"));

test("stores the three confirmed total euro prices exactly in cents and Level 6",()=>{
  assert.equal(PREMIUM_LEVEL,6);
  assert.deepEqual(PREMIUM_PLANS.map(({months,amountCents})=>[months,amountCents]),[[3,999],[6,2999],[12,4999]]);
  assert.deepEqual(PREMIUM_PLANS.map(p=>formatPremiumPrice(p.amountCents).replace(/\s/gu," ")),["9,99 €","29,99 €","49,99 €"]);
});
test("rejects older or incomplete server plan tables",()=>{
  assert.equal(matchesPremiumPlans([{months:3,amount_cents:999},{months:6,amount_cents:2999},{months:12,amount_cents:4999}]), true);
  assert.equal(matchesPremiumPlans([{months:3,amount_cents:9999},{months:6,amount_cents:34999},{months:12,amount_cents:49999}]), false);
  assert.equal(matchesPremiumPlans([]),false);
});
