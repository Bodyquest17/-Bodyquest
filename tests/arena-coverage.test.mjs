import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {test} from "node:test";

const script=fileURLToPath(new URL("../scripts/audit-arena-coverage.mjs",import.meta.url));
test("the release has 245 distinct exercises and individually rendered clips, with explanations and anatomy",()=>{
  const run=spawnSync(process.execPath,[script,"--release"],{encoding:"utf8"});
  assert.equal(run.status,0,run.stderr);
  const {totals,duplicateClips,incomplete}=JSON.parse(run.stdout);
  assert.deepEqual(totals,{catalog:245,goal:245,technique:245,anatomy:245,clip:245,distinctClips:245,complete:245});
  assert.deepEqual(incomplete,[]);
  assert.deepEqual(duplicateClips,[]);
});
