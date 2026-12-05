import test from "node:test";
import assert from "node:assert/strict";
import {getFeaturedWeeklyQuest,mayCheckFeaturedQuest,sanitizeFeaturedQuestProgress,weeklyQuestDates,weeklyQuestOptions} from "../lib/featuredWeeklyQuest.mjs";
const week=(...kinds)=>Array.from({length:7},(_,i)=>({kind:kinds[i]??"flexible",time:"",sport:""}));
const p={goal_primary:"kraft",level:16};
test("uses Monday through Sunday, keeps the same theme that week and rotates next Monday",()=>{
  const a=getFeaturedWeeklyQuest(p,undefined,"2026-12-05");
  const b=getFeaturedWeeklyQuest(p,undefined,"2026-12-06");
  const c=getFeaturedWeeklyQuest(p,undefined,"2026-12-07");
  assert.deepEqual([a.start,a.end],["2026-11-30","2026-12-06"]);
  assert.equal(a.id,b.id); assert.equal(a.title,b.title); assert.notEqual(a.title,c.title);
  assert.deepEqual([c.start,c.end],["2026-12-07","2026-12-13"]);
  assert.equal(getFeaturedWeeklyQuest(p,undefined,"2026-02-31"),null);
});
test("changes theme by goal and raises consistency, not workout load",()=>{
  for(const [level,target] of [[1,2],[5,2],[6,3],[15,3],[16,4],[100,4]]) {
    assert.equal(getFeaturedWeeklyQuest({...p,level},undefined,"2026-12-05").target,target);
  }
  const themes=["muskelaufbau","ausdauer","leistung","abnehmen","allgemein"].map(goal_primary=>getFeaturedWeeklyQuest({goal_primary,level:6},undefined,"2026-12-05"));
  assert.equal(new Set(themes.map(x=>x.title)).size,5);
  assert.ok(!themes[3].training);
});
test("honors planned sessions and doesn't turn a rest day into a workout",()=>{
  const plan=week("strength","recovery","strength","football","recovery");
  const monday=getFeaturedWeeklyQuest(p,plan,"2026-11-30");
  const tuesday=getFeaturedWeeklyQuest(p,plan,"2026-12-01");
  assert.equal(monday.target,2); assert.deepEqual(monday.days,[0,2]);
  assert.equal(mayCheckFeaturedQuest(monday,"ready"),true);
  assert.equal(mayCheckFeaturedQuest(monday,"rest"),false);
  assert.equal(mayCheckFeaturedQuest(tuesday,"ready"),false);
  const sparse=getFeaturedWeeklyQuest(p,week("strength"),"2026-11-30");
  assert.equal(sparse.training,false);
  const constrained=getFeaturedWeeklyQuest({...p,limitations:"geplante Pause"},plan,"2026-11-30");
  assert.equal(constrained.training,false);
  assert.match(constrained.id,/:recovery:/);
  assert.equal(getFeaturedWeeklyQuest({...p,limitations:"Keine Einschränkungen."},plan,"2026-11-30").training,true);
});
test("counts unique days only and rejects stale or future check-ins",()=>{
  const today="2026-12-02", quest=getFeaturedWeeklyQuest(p,undefined,today);
  const days=["2026-12-01","2026-12-01","2026-12-02","2026-12-03","2026-11-29","invalid"];
  assert.deepEqual(sanitizeFeaturedQuestProgress({id:quest.id,days},quest,today),["2026-12-01","2026-12-02"]);
  assert.deepEqual(sanitizeFeaturedQuestProgress({id:"old",days},quest,today),[]);
});
test("offers three paths on eligible days, including goal- and level-specific preparation",()=>{
  const keys=(...args)=>weeklyQuestOptions(...args).map(x=>x.id);
  const a=getFeaturedWeeklyQuest({goal_primary:"kraft",level:4},undefined,"2026-12-05");
  const b=getFeaturedWeeklyQuest({goal_primary:"ausdauer",level:8},undefined,"2026-12-05");
  assert.deepEqual(keys(a,undefined,"ready"),["main","prep","rest"]);
  assert.match(weeklyQuestOptions(a)[1].title,/Kraft/);
  assert.doesNotMatch(weeklyQuestOptions(a)[1].detail,/Plan B/);
  assert.match(weeklyQuestOptions(b)[1].title,/Ausdauer/);
  assert.match(weeklyQuestOptions(b)[1].detail,/Plan B/);
});
test("a planned or selected rest day only offers pause, and mismatched sport never offers main",()=>{
  const plan=week("strength","recovery","strength","football");
  const tuesday=getFeaturedWeeklyQuest(p,plan,"2026-12-01");
  const thursday=getFeaturedWeeklyQuest(p,plan,"2026-12-03");
  const wednesday=getFeaturedWeeklyQuest(p,plan,"2026-12-02");
  assert.deepEqual(weeklyQuestOptions(tuesday,plan,"ready").map(x=>x.id),["rest"]);
  assert.deepEqual(weeklyQuestOptions(wednesday,plan,"rest").map(x=>x.id),["rest"]);
  assert.deepEqual(weeklyQuestOptions(thursday,plan,"ready").map(x=>x.id),["prep","rest"]);
  assert.deepEqual(weeklyQuestDates(tuesday),["2026-11-30","2026-12-01","2026-12-02","2026-12-03","2026-12-04","2026-12-05","2026-12-06"]);
});
