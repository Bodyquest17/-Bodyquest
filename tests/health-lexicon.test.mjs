import test from "node:test";
import assert from "node:assert/strict";
import { healthEntries, findHealthEntries, consultHealthLexicon } from "../lib/healthLexicon.mjs";

test("every curated article has an original answer, tip and approved HTTPS reference", () => {
  const domains = ["www.dge.de", "ods.od.nih.gov", "www.who.int", "www.cdc.gov"];
  assert.equal(healthEntries.length, 19);
  assert.equal(new Set(healthEntries.map(entry => entry.id)).size, healthEntries.length);
  for (const article of healthEntries) {
    assert.ok(article.answer && article.tip && article.sources.length);
    assert.ok(article.sources.every(item => {
      const url = new URL(item.href);
      return url.protocol === "https:" && domains.includes(url.host);
    }));
  }
});
test("finds common aliases and answers simple questions from the local catalog", () => {
  assert.equal(findHealthEntries("Isoclear")[0].id, "whey");
  assert.equal(findHealthEntries("eiweiss","nutrition")[0].id, "protein");
  assert.equal(consultHealthLexicon("Hilft Kreatin beim Krafttraining?").entries[0].id, "creatine");
  assert.equal(consultHealthLexicon("Was bringt Fischöl?").entries[0].id, "omega");
});
test("does not invent answers, diagnose, or suggest supplements in concerning cases", () => {
  assert.equal(consultHealthLexicon("Starke Atemnot und Kreatin").mode, "urgent");
  assert.equal(consultHealthLexicon("Welche Medikamente passen zu Eisen?").mode, "care");
  assert.equal(consultHealthLexicon("Was soll ich machen?").mode, "unknown");
  assert.equal(consultHealthLexicon("Planet Jupiter").mode, "unknown");
});
