import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {test} from "node:test";

const script=fileURLToPath(new URL("../scripts/audit-arena-coverage.mjs",import.meta.url));
test("the release has 229 distinct exercises and individually rendered clips, with explanations and anatomy",()=>{
  const run=spawnSync(process.execPath,[script,"--release"],{encoding:"utf8"});
  assert.equal(run.status,0,run.stderr);
  const {totals,duplicateClips,incomplete}=JSON.parse(run.stdout);
  assert.deepEqual(totals,{catalog:229,goal:229,technique:229,anatomy:229,clip:229,distinctClips:229,complete:229});
  assert.deepEqual(incomplete,[]);
  assert.deepEqual(duplicateClips,[]);
});
