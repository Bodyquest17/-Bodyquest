import test from "node:test";
import assert from "node:assert/strict";
import { hydrationIsDue, hydrationCalendar, localReminderDay } from "../lib/hydrationReminder.mjs";

test("stays off until enabled and honors time and daily dismissal", () => {
  const today=new Date(2026,11,4,14,30);
  const settings={enabled:true,time:"14:00",dismissed:null};
  assert.equal(hydrationIsDue({...settings,enabled:false},today),false);
  assert.equal(hydrationIsDue({...settings,time:"14:31"},today),false);
  assert.equal(hydrationIsDue(settings,today),true);
  assert.equal(hydrationIsDue({...settings,dismissed:localReminderDay(today)},today),false);
  assert.equal(hydrationIsDue({...settings,dismissed:"2026-12-03"},today),true);
});
test("daily calendar alert starts at the next local time and validates input", () => {
  const now=new Date(2026,11,4,14,30);
  const file=hydrationCalendar("14:00",now,"fixture-123");
  assert.match(file,/DTSTART:20261205T140000\r\nDTEND:20261205T140500/);
  assert.match(file,/RRULE:FREQ=DAILY/);
  assert.match(file,/BEGIN:VALARM\r\nACTION:DISPLAY\r\nTRIGGER:PT0M/);
  assert.equal(hydrationCalendar("24:15",now,"fixture-123"),null);
  assert.equal(hydrationCalendar("14:00",now,"x\r\nunsafe"),null);
});
