import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../docs/profile-visibility-demo.html", import.meta.url), "utf8");

test("exactly ten unique, explicitly fictional DE rows", () => {
  const rows = [...html.matchAll(/<li>(.*?)<\/li>/gs)].map(([, row]) => row);
  assert.equal(rows.length, 10);
  const names = rows.map(row => {
    assert.match(row, /<span class="region">DE · Demo<\/span>/);
    assert.match(row, /aria-hidden="true"/);
    return row.match(/<strong>(Demo [^<]+)<\/strong>/)?.[1];
  });
  assert.ok(names.every(Boolean));
  assert.equal(new Set(names).size, 10);
});

test("preview is collapsed, isolated, not indexed, and never an account or standings", () => {
  assert.match(html, /<details>\s*<summary>Demo-Profile anzeigen<\/summary>/);
  assert.match(html, /name="robots" content="noindex, nofollow"/);
  assert.match(html, /aria-label="Fiktive Demo-Profile aus Deutschland"/);
  assert.match(html, /keine Konten, werden nicht mitgezählt/);
  assert.match(html, /weder in der echten Rangliste noch in der XP-Wertung/);
  assert.doesNotMatch(html, /<(?:script|img|a\b|form|iframe|link)\b|\b(?:src|href)\s*=|localStorage|fetch\(|https?:\/\//i);
});
