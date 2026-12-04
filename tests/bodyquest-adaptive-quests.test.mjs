import { test } from "node:test";
import assert from "node:assert/strict";
import { buildAdaptiveQuests, challengeProgress, dayDistance, questDay } from "../lib/adaptiveQuests.mjs";

const profile = {
  goal_primary: "muskelaufbau",
  limitations: "keine",
  fitness_level: "Anfänger",
  minutes_per_session: 45,
  days_per_week: 7,
};

test("Berlin date crosses midnight and stays calendar-based at DST boundaries", () => {
  assert.equal(questDay(new Date("2026-12-03T23:15:00Z")), "2026-12-04");
  assert.equal(questDay(new Date("2026-07-12T22:15:00Z")), "2026-07-13");
  assert.equal(dayDistance("2026-10-24", "2026-10-26"), 2);
});

test("ready plan is deterministic, varies by day and follows goal and experience", () => {
  const day = "2026-12-04";
  const first = buildAdaptiveQuests(profile, "ready", day);
  assert.deepEqual(first, buildAdaptiveQuests(profile, "ready", day));
  assert.notDeepEqual(first, buildAdaptiveQuests(profile, "ready", "2026-12-05"));
  assert.equal(first[0].key, "move-muscle");
  assert.match(first[0].detail, /bis zu 10 Min/i);
  assert.equal(buildAdaptiveQuests({ ...profile, goal_primary: "ausdauer" }, "ready", day)[0].key, "move-endurance");
  assert.equal(buildAdaptiveQuests({ ...profile, goal_primary: "leistung" }, "ready", day)[0].key, "move-sport");
});

test("low energy or limitations avoid normal load; weekly preference caps active days", () => {
  const day = "2026-12-04";
  assert.equal(buildAdaptiveQuests(profile, "easy", day)[0].key, "light");
  assert.equal(buildAdaptiveQuests(profile, "rest", day)[0].key, "pause");
  assert.equal(buildAdaptiveQuests({ ...profile, limitations: "Keine ärztliche Freigabe" }, "ready", day)[0].key, "pause");
  const days = Array.from({ length: 7 }, (_, index) => "2026-12-0" + (index + 1));
  assert.equal(days.filter((date) => buildAdaptiveQuests({ ...profile, days_per_week: 3 }, "ready", date)[0].key.startsWith("move-")).length, 3);
});

const option = { challenge_key: "start-7", title: "Konstant starten", description: "", days: 7, target: 5, published: true };
const started = { challenge_key: option.challenge_key, starts_on: "2026-12-04" };
const done = (dates) => dates.map((day) => ({ day, quest_key: "food" }));

test("challenge counts each local calendar day once and ignores days outside its window", () => {
  const checks = done(["2026-12-03", "2026-12-04", "2026-12-04", "2026-12-09", "2026-12-10", "2026-12-11"]);
  assert.deepEqual(
    [challengeProgress(option, started, checks, "2026-12-09").count, challengeProgress(option, started, checks, "2026-12-11").count],
    [2, 3],
  );
  assert.equal(challengeProgress(option, started, checks, "2026-12-04").remaining, 7);
  assert.equal(challengeProgress(option, started, checks, "2026-12-10").remaining, 1);
  assert.equal(challengeProgress(option, started, checks, "2026-12-11").status, "expired");
});

test("a completed challenge remains completed after the end", () => {
  const checks = done(["2026-12-04", "2026-12-05", "2026-12-06", "2026-12-08", "2026-12-10"]);
  assert.equal(challengeProgress(option, started, checks, "2026-12-10").status, "completed");
  assert.equal(challengeProgress(option, started, checks, "2026-12-25").status, "completed");
});
