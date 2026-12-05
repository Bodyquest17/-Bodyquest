import test from "node:test";
import assert from "node:assert/strict";
import {questDay} from "../lib/adaptiveQuests.mjs";
import {countOpenQuestReminders,getDueQuestReminder,questReminderKey,readQuestReminder} from "../lib/questReminder.mjs";

const now=new Date(2026,11,5,18,0);
const day=questDay(now);
const quest=(id,status,mission_date=day)=>({id,status,mission_date});
const settings={enabled:true,time:"18:00",dismissedDay:null};

test("reminders default off, reject corrupt values and scope keys by account",()=>{
  assert.deepEqual(readQuestReminder("bad"),{enabled:false,weeklyEnabled:false,time:"18:00",dismissedDay:null});
  assert.equal(readQuestReminder('{"enabled":true,"time":"24:00"}').enabled,false);
  assert.equal(readQuestReminder('{"enabled":"true","time":"19:30"}').enabled,false);
  assert.equal(readQuestReminder('{"enabled":true,"time":"19:30","dismissedDay":"2026-02-31"}').dismissedDay,null);
  assert.equal(readQuestReminder('{"enabled":true,"time":"19:30","dismissedDay":"2026-02-01"}').dismissedDay,"2026-02-01");
  assert.notEqual(questReminderKey("account-aaaa"),questReminderKey("account-bbbb"));
  assert.equal(questReminderKey("../malformed"),null);
});

test("only today's actionable open/rejected quests count; duplicates and irrelevant states do not",()=>{
  const mixed=[quest("a","open"),quest("a","open"),quest("b","pending"),quest("c","approved"),
    quest("d","done"),quest("e","rejected"),quest("f","open","2026-11-30"),quest("g","unknown"),null];
  assert.equal(countOpenQuestReminders(mixed,day),2);
  assert.deepEqual(getDueQuestReminder(settings,now,"ready",mixed),{day,count:2});
  assert.equal(getDueQuestReminder(settings,now,"ready",mixed.slice(2,5)),null);
  assert.equal(getDueQuestReminder(settings,now,"loading",mixed),null);
  assert.equal(getDueQuestReminder(settings,now,"unavailable",mixed),null);
});
test("local time triggers at selected minute and dismissal lasts only for the current quest day",()=>{
  const early=new Date(now.getTime()-60_000);
  assert.equal(getDueQuestReminder(settings,early,"ready",[quest("a","open")]),null);
  assert.equal(getDueQuestReminder({...settings,enabled:false},now,"ready",[quest("a","open")]),null);
  assert.equal(getDueQuestReminder({...settings,dismissedDay:day},now,"ready",[quest("a","open")]),null);
  assert.equal(getDueQuestReminder(settings,new Date("bad"),"ready",[quest("a","open")]),null);
  const next=new Date(2026,11,6,18,0);
  const nextDay=questDay(next);
  assert.deepEqual(getDueQuestReminder({...settings,dismissedDay:day},next,"ready",[quest("a","open",nextDay)]),{day:nextDay,count:1});
});

test("weekly reminder is independently opt-in and shares the daily banner",()=>{
  const weekly={owner:"account-aaaa",day,title:"Saubere Ausführung"};
  const options={...settings,weeklyEnabled:true};
  assert.equal(readQuestReminder(JSON.stringify(settings)).weeklyEnabled,false);
  assert.equal(readQuestReminder('{"weeklyEnabled":true,"time":"24:00"}').weeklyEnabled,false);
  assert.equal(getDueQuestReminder(settings,now,"ready",[],weekly),null);
  assert.deepEqual(getDueQuestReminder({...options,enabled:false},now,"unavailable",[],weekly),{day,count:0,weeklyTitle:weekly.title});
  assert.deepEqual(getDueQuestReminder(options,now,"ready",[quest("a","open")],weekly),{day,count:1,weeklyTitle:weekly.title});
  assert.equal(getDueQuestReminder(options,now,"ready",[],{...weekly,day:"2026-11-30"}),null);
  assert.equal(getDueQuestReminder({...options,dismissedDay:day},now,"ready",[],weekly),null);
});
