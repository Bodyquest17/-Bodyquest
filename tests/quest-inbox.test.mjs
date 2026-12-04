import {test} from "node:test";
import assert from "node:assert/strict";
import {INBOX_LIMIT,questInboxItems,questInboxKey,readQuestInboxSeen,updateQuestInboxSeen} from "../lib/questInbox.mjs";

const id=n=>`11111111-0000-0000-0000-${String(n).padStart(12,"0")}`;
const row=(n,status="pending",day="2026-12-04")=>({id:id(n),status,mission_date:day,title:" Quest  "});
test("inbox omits open or malformed records, bounds results, and retains only display fields",()=>{
  const input=[row(1,"open"),row(2,"constructor"),row(3,"approved","2026-02-31"),{...row(4),title:"  "},{...row(5,"approved"),private:"omit"},row(5),row(7,"rejected")];
  assert.deepEqual(questInboxItems(input),[
    {id:id(5),status:"approved",day:"2026-12-04",title:"Quest"},
    {id:id(7),status:"rejected",day:"2026-12-04",title:"Quest"},
  ]);
  assert.equal(questInboxItems(Array.from({length:80},(_,n)=>row(n))).length,INBOX_LIMIT);
});
test("read state is account-local, bounded and only retains the current mission status",()=>{
  assert.notEqual(questInboxKey(id(1)),questInboxKey(id(2)));
  assert.equal(questInboxKey("../unsafe"),null);
  assert.deepEqual(readQuestInboxSeen('{invalid'),{});
  assert.deepEqual(readQuestInboxSeen(JSON.stringify({junk:"pending",[id(2)]:"unknown",[id(1)]:"pending"})),{[id(1)]:"pending"});
  const old=updateQuestInboxSeen({},questInboxItems([row(1),row(2)]),[id(1)]);
  assert.deepEqual(old,{[id(1)]:"pending"});
  const changed=questInboxItems([row(1,"rejected"),row(2)]);
  assert.deepEqual(updateQuestInboxSeen(old,changed),{});
  assert.deepEqual(updateQuestInboxSeen({},changed,[id(1),id(2)]),{[id(1)]:"rejected",[id(2)]:"pending"});
});
