import test from "node:test";
import assert from "node:assert/strict";
import { filterTodayQuests,todayQuestCounts } from "../lib/todayQuests.mjs";
const missions=["open","rejected","pending","approved","done","future-status"].map((status,i)=>({status,id:i}));

test("includes rejected proofs with actionable tasks and counts only confirmed work as done",()=>{
  assert.deepEqual(todayQuestCounts(missions),{all:6,open:2,pending:1,done:2});
  assert.deepEqual(filterTodayQuests(missions,"open").map(m=>m.id),[0,1]);
  assert.deepEqual(filterTodayQuests(missions,"pending").map(m=>m.id),[2]);
  assert.deepEqual(filterTodayQuests(missions,"done").map(m=>m.id),[3,4]);
  assert.equal(filterTodayQuests(missions,"all").length,6);
});
test("handles a genuinely empty day",()=>{
  assert.deepEqual(todayQuestCounts([]),{all:0,open:0,pending:0,done:0});
  assert.deepEqual(filterTodayQuests([],"open"),[]);
});
