import test from "node:test";
import assert from "node:assert/strict";
import { healthEntries, findHealthEntries, consultHealthLexicon } from "../lib/healthLexicon.mjs";

test("every curated article has an original answer, tip and approved HTTPS reference", () => {
  const domains = ["www.blsdb.de", "www.egetuerk.de", "www.bfr.bund.de", "www.dge.de", "ods.od.nih.gov", "www.who.int", "www.cdc.gov", "www.nhs.uk", "www.newcastle-hospitals.nhs.uk", "acsm.org", "pubmed.ncbi.nlm.nih.gov", "www.ncbi.nlm.nih.gov"];
  assert.equal(healthEntries.length, 48);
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

test("everyday training, body and nutrition questions prioritize the intended answer", () => {
  for (const [question, id] of [
    ["Ist Muskelkater nach Krafttraining normal?", "soreness"],
    ["Wie lange Pause zwischen den Sätzen?", "breaks"],
    ["Wie oft soll ich Krafttraining machen?", "frequency"],
    ["Muss ich mich vor dem Krafttraining aufwärmen?", "warmup"],
    ["Wie mache ich einen Cool-down?", "cooldown"],
    ["Was kann ich am Ruhetag machen?", "restdays"],
    ["Wie schaffe ich mehr Schritte am Tag?", "everyday"],
    ["Was bedeutet Sprechtest beim Cardio?", "cardio-intensity"],
    ["Wie esse ich ausgewogen, auch mit Vollkorn?", "balanced"],
    ["Tipps für eine bessere Schlafroutine?", "sleep-routine"],
  ]) {
    const result = consultHealthLexicon(question);
    assert.equal(result.mode, "match", question);
    assert.equal(result.entries[0].id, id, question);
  }
});

test("urgent and clinical wording takes priority over new topics", () => {
  for (const [question, mode] of [
    ["Muskelkater und Druck in der Brust", "urgent"],
    ["Beim Cardio bekomme ich keine Luft", "urgent"],
    ["Starke Knieschmerzen trotz Aufwärmen", "care"],
    ["Krafttraining mit einer Verletzung: Wie oft?", "care"],
    ["Während der Schwangerschaft: Wie esse ich ausgewogen?", "care"],
  ]) {
    assert.deepEqual(consultHealthLexicon(question), { mode, entries: [] }, question);
  }
});

test("Coach question list covers every sourced article exactly once and has four useful filters", async () => {
  const { getCoachQuestions, coachTopics } = await import("../lib/healthCoachQuestions.mjs");
  const allQuestions = getCoachQuestions();
  assert.equal(new Set(allQuestions.map(item => item.question)).size, healthEntries.length);
  assert.deepEqual(allQuestions.map(item => item.entry.id).sort(), healthEntries.map(entry => entry.id).sort());
  assert.ok(allQuestions.every(item => item.question.endsWith("?")));
  const filtered = Object.keys(coachTopics).filter(topic => topic !== "all").flatMap(topic => {
    const questions = getCoachQuestions(topic);
    assert.ok(questions.length >= 5);
    assert.ok(questions.every(item => item.topic === topic));
    return questions;
  });
  assert.equal(filtered.length, allQuestions.length);
  assert.equal(getCoachQuestions("recovery").find(item => item.entry.id === "soreness").question, "Was bedeutet Muskelkater?");
});

test("Coach question search matches aliases, prefixes and German spellings within the selected topic", async () => {
  const { getCoachQuestions } = await import("../lib/healthCoachQuestions.mjs");
  const ids = (topic, search) => getCoachQuestions(topic, search).map(item => item.entry.id);
  assert.deepEqual(ids("all", "  ISOclear "), ["whey"]);
  assert.deepEqual(ids("all", "muskelkat"), ["soreness"]);
  assert.deepEqual(ids("fitness", "aufwaermen"), ["warmup"]);
  assert.deepEqual(ids("fitness", "aufwärmen"), ["warmup"]);
  assert.deepEqual(ids("supplements", "fischöl algenöl"), ["omega"]);
  assert.deepEqual(ids("recovery", "fischöl"), []);
  assert.deepEqual(ids("all", "Planet Jupiter"), []);
  assert.equal(ids("all", "  ").length, healthEntries.length);
});

test("new supplement topics resolve specifically and retain the advice boundary", async () => {
  const { getCoachQuestions } = await import("../lib/healthCoachQuestions.mjs");
  for (const [phrase,id] of [["Was bringt Zink?","zinc"],["Vitamin B12 bei veganer Ernährung","b12"],["Schwarzkuemmeloel","blackseed"]]) {
    assert.equal(consultHealthLexicon(phrase).entries[0]?.id,id,phrase);
  }
  assert.equal(consultHealthLexicon("Schwarzkümmelöl mit Medikamenten").mode,"care");
  assert.equal(getCoachQuestions("supplements","schwarzkuemmel")[0]?.entry.id,"blackseed");
});

test("knowledge expansion is searchable and recovery has its own section", () => {
  for (const [q, category, expected] of [
    ["Sucuk","nutrition","sucuk"], ["Muskelversagen","fitness","failure"],
    ["Folsäure","supplements","folate"], ["Schlafqualität","recovery","sleep-quality"]
  ]) assert.equal(findHealthEntries(q, category)[0]?.id, expected);
  assert.equal(findHealthEntries("Schlafqualität","fitness").length, 0);
});
