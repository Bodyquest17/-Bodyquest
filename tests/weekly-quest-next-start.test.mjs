import test from "node:test";
import assert from "node:assert/strict";
import { nextTimedWeekUnit, sanitizeQuestWeek } from "../lib/weeklyQuestPlan.mjs";

const week = sanitizeQuestWeek([
  {kind:"padel", time:"19:00", more:[{kind:"strength", time:"08:00"}]},
  {kind:"boxing"},
  {kind:"recovery"},
  {kind:"football", time:"18:45"},
]);

test("chooses the earliest non-past start today, including the current minute", () => {
  assert.equal(nextTimedWeekUnit(week, 0, "08:00").unit.kind, "strength");
  assert.deepEqual(nextTimedWeekUnit(week, 0, "08:01"), {index:0, daysAway:0, unit:{kind:"padel", time:"19:00", sport:""}});
});
test("skips untimed sessions and rest when the last timed start has passed", () => {
  assert.equal(nextTimedWeekUnit(week, 0, "19:01").daysAway, 3);
  assert.equal(nextTimedWeekUnit(week, 1, "14:00").unit.kind, "football");
});
test("wraps at the end of the week and can find a single slot seven days later", () => {
  assert.equal(nextTimedWeekUnit(week, 6, "23:59").daysAway, 1);
  const once = sanitizeQuestWeek([{kind:"football",time:"20:00"}]);
  assert.equal(nextTimedWeekUnit(once, 0, "20:01").daysAway, 7);
});
test("does not invent a start for unscheduled data or invalid time", () => {
  assert.equal(nextTimedWeekUnit(sanitizeQuestWeek([{kind:"football"}]), 0, "16:00"), null);
  assert.equal(nextTimedWeekUnit(week, -1, "16:00"), null);
  assert.equal(nextTimedWeekUnit(week, 0, "24:00"), null);
});
