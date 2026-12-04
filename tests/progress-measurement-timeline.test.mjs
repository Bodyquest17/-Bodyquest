import test from "node:test";
import assert from "node:assert/strict";
import { chartCoordinates,measurementTimeline } from "../lib/progressMeasurements.mjs";

test("filters real calendar days, excludes missing values and never guesses a zero",()=>{
 const rows=[{log_date:"2026-11-04",weight:81},{log_date:"2026-11-05",weight:"80.5"},{log_date:"2026-12-03",weight:null},{log_date:"2026-12-04",weight:" "},{log_date:"2026-11-31",weight:99},{log_date:"2026-12-09",weight:78}];
 assert.deepEqual(measurementTimeline(rows,"weight",30,"2026-12-04").map(x=>[x.date,x.value]),[["2026-11-05",80.5]]);
});
test("deduplicates a day and spaces uneven dates by time, not by submission index",()=>{
 const rows=[{log_date:"2026-11-04",weight:81},{log_date:"2026-11-05",weight:82},{log_date:"2026-11-05",weight:83},{log_date:"2026-12-04",weight:81}];
 const plotted=chartCoordinates(measurementTimeline(rows,"weight","all","2026-12-04"));
 assert.deepEqual(plotted.map(x=>x.value),[81,83,81]);
 assert.ok(plotted[1].x<40);
 assert.equal(plotted[2].x,288);
});
test("a constant value plots centrally without inventing a change",()=>{
 const rows=[{log_date:"2026-12-03",weight:80},{log_date:"2026-12-04",weight:80}];
 const plotted=chartCoordinates(measurementTimeline(rows,"weight",90,"2026-12-04"));
 assert.deepEqual(plotted.map(x=>x.y),[61,61]);
 assert.deepEqual(chartCoordinates([]),[]);
});
