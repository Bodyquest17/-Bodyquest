import {test} from "node:test";
import assert from "node:assert/strict";
import {arenaWeekDays, summarizeArenaHistory} from "../lib/arenaHistory.mjs";
const now=new Date(2026,11,4,12);
const session=(day,hour=0)=>({id:String(day)+":"+hour,completed_at:new Date(2026,11,day,hour).toISOString(),exercise_count:3,xp_awarded:6});
test("last seven calendar days include this morning and the earliest midnight",()=>{
  const mixed=[session(4,14),session(4),session(3),session(-2),session(-3)];
  const result=summarizeArenaHistory(mixed,true,now);
  assert.deepEqual(result.entries,[mixed[1],mixed[2],mixed[3]]);
  assert.equal(result.exercises,9);
  assert.equal(result.xp,18);
});
test("unfiltered summary uses loaded rows and ignores invalid timestamps or numeric values",()=>{
  const items=[session(-10),{id:"bad",completed_at:"bad",exercise_count:80,xp_awarded:100},{...session(3),exercise_count:null,xp_awarded:-3}];
  const result=summarizeArenaHistory(items,false,now);
  assert.equal(result.entries.length,2);
  assert.equal(result.exercises,3);
  assert.equal(result.xp,6);
});
test("week bins cover seven local days, ignore future workouts and count multiple sessions on one day",()=>{
  const mixed=[session(4,14),session(4,10),session(4),session(-2,23),session(-3,23)];
  const days=arenaWeekDays(mixed,now);
  assert.deepEqual(days.map(day=>day.workouts),[1,0,0,0,0,0,2]);
  assert.deepEqual(days.map(day=>day.date.getDate()),[28,29,30,1,2,3,4]);
  assert.deepEqual(days.map(day=>day.today),[false,false,false,false,false,false,true]);
  assert.equal(days.every(day=>day.date.getHours()===0),true);
});
test("empty or invalid history does not create activity",()=>{
  const days=arenaWeekDays([{id:"bad",completed_at:"bad"}],now);
  assert.equal(days.length,7);
  assert.ok(days.every(day=>day.workouts===0));
  assert.deepEqual(arenaWeekDays([],now),days);
});
