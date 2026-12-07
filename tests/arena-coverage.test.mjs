import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {test} from "node:test";

const script=fileURLToPath(new URL("../scripts/audit-arena-coverage.mjs",import.meta.url));
test("the release has 219 distinct exercises and individually rendered clips, with explanations and anatomy",()=>{
  const run=spawnSync(process.execPath,[script,"--release"],{encoding:"utf8"});
  assert.equal(run.status,0,run.stderr);
  const {totals,duplicateClips,incomplete}=JSON.parse(run.stdout);
  assert.deepEqual(totals,{catalog:219,goal:219,technique:219,anatomy:219,clip:219,distinctClips:219,complete:219});
  assert.deepEqual(incomplete,[]);
  assert.deepEqual(duplicateClips,[]);
});
