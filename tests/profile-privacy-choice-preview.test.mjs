import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const html = readFileSync(new URL("../docs/profile-privacy-choice-preview.html", import.meta.url), "utf8");
const source = html.match(/<script>([\s\S]*?)<\/script>/)[1];

function setup() {
  let selected;
  const events = {};
  const elements = {
    visibility: {querySelector: () => selected ? {value:selected} : null, addEventListener: (e, run) => events[e] = run},
    review: {disabled:true, addEventListener: (e, run) => events[e] = run},
    result: {textContent:""},
  };
  const ctx = {document: { getElementById: id => elements[id] }};
  runInNewContext(source, ctx);
  return { elements, events, ctx, choose(value) { selected = value; events.change(); }};
}

test("there is no preselected answer, no automatic submit, and no existing data or network access", () => {
  const {elements, events} = setup();
  assert.equal((html.match(/<input type="radio"/g) ?? []).length, 2);
  assert.doesNotMatch(html, /<input[^>]+\bchecked\b|<form\b|\b(?:src|href)\s*=|localStorage|sessionStorage|fetch\(|XMLHttpRequest|document\.cookie|https?:\/\//i);
  assert.match(html, /<button id="review" type="button" disabled>/);
  assert.match(html, /role="status" aria-live="polite"/);
  assert.equal(elements.review.disabled, true);
  events.click();
  assert.equal(elements.result.textContent, "");
});

test("explicit private and members choices propose synchronized flags without applying them", () => {
  const x = setup();
  for (const [choice, visible, label] of [["private", false, "Privat"], ["members", true, "Für angemeldete Mitglieder sichtbar"]]) {
    x.choose(choice);
    assert.equal(x.elements.review.disabled, false);
    assert.equal(x.elements.result.textContent, "");
    assert.deepEqual(JSON.parse(JSON.stringify(x.ctx.previewVisibility(choice))), {is_public:visible,show_in_leaderboard:visible});
    x.events.click();
    assert.equal(x.elements.result.textContent, "Vorschau: " + label + ". Nichts gespeichert.");
  }
  x.choose("unknown");
  assert.equal(x.elements.review.disabled, true);
  assert.equal(x.ctx.previewVisibility("unknown"), null);
  assert.equal(x.elements.result.textContent, "");
});
