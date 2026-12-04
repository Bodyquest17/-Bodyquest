import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

async function load(path) {
  const script = await readFile(new URL(path, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(script, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
  return import("data:text/javascript;base64," + Buffer.from(outputText).toString("base64"));
}
const { asFood, isFoodBarcode } = await load("../lib/health-foods.ts");
const { isHealthTopic, healthGuide, readGroundedAnswer } = await load("../lib/health-coach.ts");
const sample = { product_name: "Testwasser", code: "4001234567893", nutriments: { "energy-kcal_100g": 0, proteins_100g: 0, carbohydrates_100g: "0", fat_100g: 0 } };

test("echte Nullwerte übernehmen, fehlende oder falsche Nährwerte nie als Null ausgeben", () => {
  assert.deepEqual(asFood(sample), { name: "Testwasser", code: "4001234567893", kcal: 0, protein: 0, carbs: 0, fat: 0, source: "open-food-facts" });
  for (const value of [undefined, null, "", false, -1, 150]) {
    assert.equal(asFood({ ...sample, nutriments: { ...sample.nutriments, fat_100g: value } }), null);
  }
  assert.equal(isFoodBarcode("4001234567893"), true);
  assert.equal(isFoodBarcode("4001X34567893"), false);
});

test("Themen sind eine feste Allowlist und die integrierte Orientierung hat eine Quelle", () => {
  assert.equal(isHealthTopic("recovery"), true);
  assert.equal(isHealthTopic("constructor"), false);
  assert.equal(isHealthTopic("ich habe Kopfschmerzen"), false);
  assert.match(healthGuide("nutrition").sources[0].url, /^https:\/\/www\.dge\.de\//);
});

function grounded(url, withSearch = true) {
  return { status: "completed", output: [
    ...(withSearch ? [{ type: "web_search_call" }] : []),
    { type: "message", content: [{ type: "output_text", text: "Beispiel", annotations: [{ type: "url_citation", title: "DGE", url, end_index: 8 }] }] },
  ] };
}
test("nur belegte Web-Antworten mit echten HTTPS-Quellen auf der Allowlist ausgeben", () => {
  assert.deepEqual(readGroundedAnswer(grounded("https://www.dge.de/test")), { mode: "web", answer: "Beispiel 〔1〕", sources: [{ title: "DGE", url: "https://www.dge.de/test" }] });
  for (const url of ["https://www.dge.de.evil.test/", "http://www.dge.de/", "https://x@www.dge.de/", "https://www.dge.de:8443/", "javascript:alert(1)"]) {
    assert.equal(readGroundedAnswer(grounded(url)), null);
  }
  assert.equal(readGroundedAnswer(grounded("https://www.dge.de/test", false)), null);
});
