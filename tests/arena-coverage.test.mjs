import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {test} from "node:test";

const script=fileURLToPath(new URL("../scripts/audit-arena-coverage.mjs",import.meta.url));
test("the release has 170 distinct exercises and individually rendered clips, with explanations and anatomy",()=>{
  const run=spawnSync(process.execPath,[script,"--release"],{encoding:"utf8"});
  assert.equal(run.status,0,run.stderr);
  const {totals,duplicateClips,incomplete}=JSON.parse(run.stdout);
  assert.deepEqual(totals,{catalog:170,goal:170,technique:170,anatomy:170,clip:170,distinctClips:170,complete:170});
  assert.deepEqual(incomplete,[]);
  assert.deepEqual(duplicateClips,[]);
});
