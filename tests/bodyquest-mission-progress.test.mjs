import test from "node:test";
import assert from "node:assert/strict";
import { missionWindow, summarizeMissions } from "../lib/missionProgress.mjs";

const date = "2026-03-29";
const range = missionWindow(date, 7);
const row = (id, status, category = "regeneration", mission_date = date) => ({ id, status, category, mission_date });

test("7 and 30 day windows are inclusive across daylight saving and year changes", () => {
  assert.deepEqual(range, {start: "2026-03-23", end: date});
  assert.deepEqual(missionWindow("2026-01-03", 30), {start: "2025-12-05", end: "2026-01-03"});
  assert.throws(() => missionWindow("2026-02-29", 7), /Invalid mission date/);
});

test("counts only stored completions and distinct activity and recovery days", () => {
  const rows = [row("1","approved"), row("2","done"), row("3","pending"), row("4","rejected"),
    row("5","done","kraft",range.start), row("6","open","kraft",range.start)];
  assert.deepEqual(summarizeMissions(rows, rows.length, range), { confirmed: 3, activeDays: 2, recoveryDays: 1 });
});

test("shows zero only for an exact, complete result and withholds unknown totals", () => {
  assert.deepEqual(summarizeMissions([], 0, range), { confirmed: 0, activeDays: 0, recoveryDays: 0 });
  for (const [rows, count] of [[[], null], [[], 1], [[row("1","done"),row("1","done")], 2],
    [[row("1","unexpected")],1], [[row("1","done","kraft","2026-03-30")],1]]) {
    assert.equal(summarizeMissions(rows, count, range), null);
  }
  assert.deepEqual(summarizeMissions([row("1","done","unknown")], 1, range), {confirmed: 1, activeDays: 1, recoveryDays: null});
});
