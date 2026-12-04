import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {test} from "node:test";

const script=fileURLToPath(new URL("../scripts/audit-arena-coverage.mjs",import.meta.url));
test("coverage audit counts the union and flags missing clips as incomplete",()=>{
  const run=spawnSync(process.execPath,[script],{encoding:"utf8"});
  assert.equal(run.status,0,run.stderr);
  const {totals,incomplete}=JSON.parse(run.stdout);
  assert.equal(totals.goal,123);
  assert.ok(totals.technique>=104&&totals.anatomy>=104);
  assert.equal(totals.catalog-totals.complete,incomplete.length);
  assert.ok(incomplete.every(row=>!row.clip||!row.anatomy||!row.technique));
  const release=spawnSync(process.execPath,[script,"--release"],{encoding:"utf8"});
  assert.equal(release.status,totals.catalog===totals.goal&&!incomplete.length?0:1);
});
