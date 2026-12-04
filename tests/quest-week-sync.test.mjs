import assert from "node:assert/strict";
import { test } from "node:test";
import {
  applySyncedQuestWeek, equalQuestWeekSyncPayload, parseSyncedQuestWeek, questWeekSyncPreviewAllowed,
  readQuestWeekSyncRow, toQuestWeekSyncPayload,
} from "../lib/questWeekSync.mjs";

const local=[
  {kind:"other",time:"18:00",sport:"Padel Privatsport"},
  {kind:"strength",time:"13:00",sport:"Discard"},
  {kind:"flexible",time:"22:00",check:"rest"},
  {kind:"recovery",time:"",limitations:"Private"},
];

test("sync is denied by default, in production and for a nonexact flag",()=>{
  for (const stage of [undefined,null,"production","development","Preview"]) {
    assert.equal(questWeekSyncPreviewAllowed(stage,"1"),false);
  }
  for(const flag of [undefined,null,1,"true","0"]) assert.equal(questWeekSyncPreviewAllowed("preview",flag),false);
  assert.equal(questWeekSyncPreviewAllowed("preview","1"),true);
});
test("only categories and valid optional clock strings are serialized",()=>{
  const payload=toQuestWeekSyncPayload(local);
  assert.equal(payload.length,7);
  assert.deepEqual(payload.slice(0,4),[
    {kind:"other",time:"18:00"},
    {kind:"strength",time:"13:00"},
    {kind:"flexible",time:""},
    {kind:"recovery",time:""},
  ]);
  assert.equal(payload.every(s=>Object.keys(s).length===2),true);
  assert.deepEqual(parseSyncedQuestWeek(payload),payload);
});
test("malformed server objects fail closed and never replace the local schedule",()=>{
  const valid=toQuestWeekSyncPayload(local);
  for(const slot of [null,{},[],{kind:"other",time:123},{kind:"flexible",time:"21:00"},{kind:"other",time:"18:00\n"},{kind:"other",time:"",sport:"Private"}]){
    const invalid=[slot,...valid.slice(1)];
    assert.equal(parseSyncedQuestWeek(invalid),null);
    assert.equal(applySyncedQuestWeek(invalid,local),null);
  }
  assert.equal(parseSyncedQuestWeek(Array(7)),null);
  assert.equal(readQuestWeekSyncRow({week:valid,revision:"wrong"}),null);
  assert.deepEqual(readQuestWeekSyncRow({week:valid,revision:"11111111-0000-0000-0000-000000000001"}).week,valid);
});
test("payload adoption leaves device-only label only for same category and time",()=>{
  const match=toQuestWeekSyncPayload(local);
  assert.equal(applySyncedQuestWeek(match,local)[0].sport,"Padel Privatsport");
  const remote=[{kind:"other",time:"09:30"},...match.slice(1)];
  assert.equal(applySyncedQuestWeek(remote,local)[0].sport,"");
  assert.equal(local[0].sport,"Padel Privatsport");
  assert.equal(equalQuestWeekSyncPayload(match,remote),false);
  assert.equal(equalQuestWeekSyncPayload(match,toQuestWeekSyncPayload(applySyncedQuestWeek(match,local))),true);
});
