import assert from "node:assert/strict";
import test from "node:test";
import { moveWeekUnit, sanitizeQuestWeek } from "../lib/weeklyQuestPlan.mjs";

test("moves a primary appointment, promotes the next source entry and preserves the destination", () => {
  const week=sanitizeQuestWeek([{kind:"other",sport:"Schwimmen",time:"08:00",more:[{kind:"padel",time:"19:30"},{kind:"boxing"}]},{kind:"strength",time:"10:00"}]);
  const before=structuredClone(week);
  const moved=moveWeekUnit(week,0,0,1);
  assert.equal(moved.status,"added");
  assert.deepEqual(moved.week[0],{kind:"padel",time:"19:30",sport:"",more:[{kind:"boxing",time:"",sport:""}]});
  assert.deepEqual(moved.week[1],{kind:"strength",time:"10:00",sport:"",more:[{kind:"other",time:"08:00",sport:"Schwimmen"}]});
  assert.deepEqual(week,before);
});

test("moves secondary entries and leaves the source open after moving the last appointment", () => {
  const week=sanitizeQuestWeek([{kind:"strength",more:[{kind:"padel"}]}]);
  const once=moveWeekUnit(week,0,1,1);
  assert.equal(once.week[0].more,undefined);
  assert.equal(once.week[1].kind,"padel");
  const twice=moveWeekUnit(once.week,0,0,2);
  assert.equal(twice.week[0].kind,"flexible");
  assert.equal(twice.week[2].kind,"strength");
});

test("rejects a move without touching the source if invalid, duplicate, full or a rest day", () => {
  const week=sanitizeQuestWeek([{kind:"padel"},{kind:"recovery"},{kind:"padel"},
    {kind:"boxing",more:[{kind:"strength"},{kind:"football"},{kind:"other",sport:"Tennis"},{kind:"other",sport:"Schwimmen"}]}]);
  for(const [target,entry,status] of [[0,0,"invalid"],[1,0,"rest"],[2,0,"duplicate"],[3,0,"full"],[4,3,"invalid"]]){
    const result=moveWeekUnit(week,0,entry,target);
    assert.equal(result.status,status);
    assert.equal(result.week,week);
  }
});
