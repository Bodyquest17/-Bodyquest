import test from "node:test";
import assert from "node:assert/strict";
import {parseStepCount} from "../lib/healthSteps.mjs";
test("understands whole step counts including iPhone-style separators",()=>{
  for (const raw of ["8452","8.452","8,452","8 452","8\u00A0452","8\u202F452"]) assert.equal(parseStepCount(raw),8452,raw);
  assert.equal(parseStepCount("0"),0);
  assert.equal(parseStepCount("200.000"),200000);
});
test("rejects decimals, malformed groups, scientific notation and out-of-range values",()=>{
  for (const raw of ["","-2","8,45","8.452 000","200001","1e3","0x40","250 Schritte"]) assert.equal(parseStepCount(raw),null,raw);
});
