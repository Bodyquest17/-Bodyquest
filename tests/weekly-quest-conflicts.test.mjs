import assert from "node:assert/strict";
import test from "node:test";
import { repeatedWeekStartTimes } from "../lib/weeklyQuestPlan.mjs";

test("warns once for each identical known start, but not for untimed activities or rest days", () => {
  const slot={kind:"strength",time:"19:00",more:[{kind:"padel",time:"19:00"},{kind:"football",time:"19:00"},{kind:"boxing"},{kind:"other",time:"invalid"}]};
  assert.deepEqual(repeatedWeekStartTimes(slot),["19:00"]);
  assert.deepEqual(repeatedWeekStartTimes({...slot,kind:"recovery"}),[]);
  assert.deepEqual(repeatedWeekStartTimes({kind:"strength",more:[{kind:"boxing"}]}),[]);
});
