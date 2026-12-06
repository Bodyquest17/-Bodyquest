import test from "node:test";
import assert from "node:assert/strict";
import { buildWeeklyQuests, sanitizeQuestWeek, weekDayIndex } from "../lib/weeklyQuestPlan.mjs";
import { questDay } from "../lib/adaptiveQuests.mjs";

const starter = sanitizeQuestWeek([
  { kind: "recovery" },
  { kind: "strength", time: "17:15" },
  { kind: "football", time: "19:00" },
  { kind: "other", sport: "Padel", time: "18:00" },
]);

test("matches weekdays and prioritizes existing football practice over an extra workout", () => {
  const wednesday = "2026-12-02";
  assert.equal(weekDayIndex(wednesday), 2);
  assert.equal(questDay(new Date("2026-12-01T23:10:00Z")), wednesday);
  const [a] = buildWeeklyQuests({goal_primary: "muskelaufbau"}, starter, "ready", wednesday);
  const [b] = buildWeeklyQuests({goal_primary: "ausdauer"}, starter, "ready", wednesday);
  assert.equal(a.key, "week-football");
  assert.match(a.detail, /Fußball um 19:00/);
  assert.match(a.detail, /schweres Krafttraining für die Beine weg/);
  assert.match(b.detail, /achte im gewohnten training auf dein tempo/i);
  assert.match(buildWeeklyQuests({}, starter, "ready", "2026-12-01")[0].detail, /Morgen ist Fußball/);
});

test("supports another sport, protected recovery, open days, and today's energy", () => {
  assert.match(buildWeeklyQuests({}, starter, "ready", "2026-12-03")[0].title, /Padel/);
  assert.equal(buildWeeklyQuests({}, starter, "ready", "2026-11-30")[0].key, "week-rest");
  assert.equal(buildWeeklyQuests({}, starter, "ready", "2026-12-04")[0].key, "week-flexible");
  assert.equal(buildWeeklyQuests({}, starter, "easy", "2026-12-02")[0].key, "week-light");
  assert.equal(buildWeeklyQuests({}, starter, "rest", "2026-12-02")[0].key, "pause");
  assert.equal(buildWeeklyQuests({limitations: "Verletzung"}, starter, "ready", "2026-12-02")[0].key, "pause");
  assert.equal(buildWeeklyQuests({limitations: "keine"}, starter, "ready", "2026-12-02")[0].key, "week-football");
  assert.equal(buildWeeklyQuests({}, starter, "ready", "2026-12-02").length, 3);
});

test("sanitizes account-local records and ignores unknown fields and invalid times", () => {
  const records = sanitizeQuestWeek([{ kind: "__proto__" }, { kind: "recovery", time: "20:30", sport: "Test" }, {kind:"other", sport: "  " + "x".repeat(90), time: "23:59"}, {kind:"strength", time:"29:89"}]);
  assert.equal(records.length, 7);
  assert.deepEqual(records[0], {kind:"flexible", time:"", sport:""});
  assert.deepEqual(records[1], {kind:"recovery", time:"", sport:""});
  assert.equal(records[2].sport.length, 30);
  assert.equal(records[2].time, "23:59");
  assert.equal(records[3].time, "");
});

test("keeps a legacy first activity and multiple independent same-day sessions",async()=>{
  const {weekSportUnits,weekDayDescription,maxDailyUnits}=await import("../lib/weeklyQuestPlan.mjs");
  const [day]=sanitizeQuestWeek([{kind:"other",time:"19:00",sport:"Padel",more:[
    {kind:"strength",time:"08:00"},{kind:"boxing",time:"21:00"},{kind:"recovery",time:"11:00"},
    {kind:"football",time:"invalid"},{kind:"padel",time:"10:00"},
  ]}]);
  assert.equal(day.kind,"other");
  assert.deepEqual(weekSportUnits(day).map(({kind,time})=>[kind,time]),[["strength","08:00"],["other","19:00"],["boxing","21:00"],["football",""]]);
  assert.equal(weekDayDescription(day),"Krafttraining um 08:00 · Padel um 19:00 · Boxen um 21:00 · Fußball");
  assert.equal(maxDailyUnits,5);
  assert.deepEqual(sanitizeQuestWeek([{kind:"recovery",more:[{kind:"boxing"}]}])[0],{kind:"recovery",time:"",sport:""});
  const [today]=buildWeeklyQuests({},[day],"ready","2026-12-07");
  assert.equal(today.key,"week-multiple");
  assert.match(today.detail,/Krafttraining um 08:00.*Padel um 19:00/);
  assert.match(today.detail,/Kein Extra-Workout nötig/);
});

test("secondary sessions count for weekly focus without counting the same day twice",async()=>{
  const {getFeaturedWeeklyQuest}=await import("../lib/featuredWeeklyQuest.mjs");
  const schedule=sanitizeQuestWeek([{kind:"strength",more:[{kind:"padel"},{kind:"football"}]},
    {kind:"strength",more:[{kind:"boxing"}]}]);
  const featured=getFeaturedWeeklyQuest({goal_primary:"leistung",level:8},schedule,"2026-12-07");
  assert.deepEqual(featured.days,[0,1]);
  assert.equal(featured.target,2);
  assert.equal(featured.family,"sport");
});

test("copies one session without overwriting existing entries, rest days or duplicates",async()=>{
  const {copyWeekUnit}=await import("../lib/weeklyQuestPlan.mjs");
  const week=sanitizeQuestWeek([{kind:"other",sport:"Padel",time:"19:00",more:[{kind:"strength",time:"08:00"}]},
    {kind:"recovery"},{kind:"football",time:"18:00"},{kind:"padel",time:"19:00"},
    {kind:"boxing",more:Array.from({length:4},()=>({kind:"football"}))}]);
  assert.equal(copyWeekUnit(week,0,0,1).status,"rest");
  assert.equal(copyWeekUnit(week,0,0,3).status,"duplicate");
  assert.equal(copyWeekUnit(week,0,0,4).status,"full");
  assert.equal(copyWeekUnit(week,0,0,0).status,"invalid");
  assert.equal(copyWeekUnit(week,0,4,2).status,"invalid");
  const copy=copyWeekUnit(week,0,0,2);
  assert.equal(copy.status,"added");
  assert.deepEqual(copy.week[2],{kind:"football",time:"18:00",sport:"",more:[{kind:"other",time:"19:00",sport:"Padel"}]});
  assert.equal(copy.week[0],week[0]);
  assert.equal(week[2].more,undefined);
  assert.deepEqual(copyWeekUnit(week,0,1,6).week[6],{kind:"strength",time:"08:00",sport:""});
});
