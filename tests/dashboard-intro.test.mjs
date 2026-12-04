import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
const source = readFileSync(new URL("../lib/dashboard-boot.ts",import.meta.url),"utf8");
const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ES2022,target:ts.ScriptTarget.ES2022}});
const intro=await import("data:text/javascript;base64,"+Buffer.from(outputText).toString("base64"));

test("initially zero and never estimates 100% while waiting",()=>{
  assert.equal(intro.dashboardWaitingProgress(0),0);
  assert.ok(intro.dashboardWaitingProgress(500)>0);
  assert.equal(intro.dashboardWaitingProgress(60_000),92);
});
test("finishes quickly only when ready",()=>{
  assert.equal(intro.dashboardFinishingProgress(75,0),75);
  assert.ok(intro.dashboardFinishingProgress(75,80)<100);
  assert.equal(intro.dashboardFinishingProgress(75,intro.DASHBOARD_INTRO_FINISH_MS),100);
  assert.equal(intro.DASHBOARD_INTRO_TARGET_MS+intro.DASHBOARD_INTRO_READY_MS,2120);
  assert.ok(intro.dashboardFinishingProgress(0,1000,1900)<100);
});
test("a recent landing-page handoff is one-shot and short-lived",()=>{
  assert.equal(intro.consumeDashboardHandoff(),false);
  intro.beginDashboardHandoff();
  assert.equal(intro.consumeDashboardHandoff(),true);
  assert.equal(intro.consumeDashboardHandoff(),false);
  intro.beginDashboardHandoff();
  assert.equal(intro.consumeDashboardHandoff(Date.now()+3100),false);
});
