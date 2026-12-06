import test from "node:test";
import assert from "node:assert/strict";
import {filterQuestInbox, updateQuestInboxSeen} from "../lib/questInbox.mjs";

test("mission status and unread filters combine, and only selected items become read", () => {
  const rows = [
    {id:"1",status:"pending"},{id:"2",status:"rejected"},
    {id:"3",status:"rejected"},{id:"4",status:"done"},
  ];
  const seen = {"1":"pending","2":"pending","3":"rejected"};
  const filtered = filterQuestInbox(rows, seen, "rejected");
  assert.deepEqual(filtered.visible.map(row=>row.id),["2","3"]);
  assert.deepEqual(filtered.unread.map(row=>row.id),["2"]);
  assert.deepEqual(filterQuestInbox(rows, seen, "rejected", true).visible, filtered.unread);
  const next=updateQuestInboxSeen(seen,rows,filtered.unread.map(item=>item.id));
  assert.deepEqual(filterQuestInbox(rows,next,"all",true).visible.map(row=>row.id),["4"]);
  assert.deepEqual(filterQuestInbox(rows,next,"rejected",true).visible,[]);
  assert.deepEqual(seen, {"1":"pending","2":"pending","3":"rejected"});
});
