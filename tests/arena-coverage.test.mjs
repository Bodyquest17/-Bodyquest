import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {test} from "node:test";

const script=fileURLToPath(new URL("../scripts/audit-arena-coverage.mjs",import.meta.url));
test("the release has 232 distinct exercises and individually rendered clips, with explanations and anatomy",()=>{
  const run=spawnSync(process.execPath,[script,"--release"],{encoding:"utf8"});
  assert.equal(run.status,0,run.stderr);
  const {totals,duplicateClips,incomplete}=JSON.parse(run.stdout);
  assert.deepEqual(totals,{catalog:232,goal:232,technique:232,anatomy:232,clip:232,distinctClips:232,complete:232});
  assert.deepEqual(incomplete,[]);
  assert.deepEqual(duplicateClips,[]);
});
