import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

async function importHelper(relativePath) {
  const source = readFileSync(new URL(relativePath, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } });
  return import("data:text/javascript;base64," + Buffer.from(outputText).toString("base64"));
}

const { HOME_LANGUAGE_OPTIONS } = await importHelper("../lib/home-locale.ts");
const { GOALS } = await importHelper("../lib/goals.ts");
const { ONBOARDING_COPY, ONBOARDING_GOAL_COPY, parseOnboardingNumber } = await importHelper("../lib/onboarding-copy.ts");
const { CHALLENGE_COPY, challengeCardCopy } = await importHelper("../lib/challenge-copy.ts");
const { localizeBodyQuestText } = await importHelper("../lib/bodyquest-locale-format.ts");

test("onboarding and challenge controls have ten complete dictionaries with matching placeholders", () => {
  const languages = HOME_LANGUAGE_OPTIONS.map(([code]) => code);
  const placeholderNames = (value) => [...value.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
  for (const dictionary of [ONBOARDING_COPY, CHALLENGE_COPY]) {
    assert.deepEqual(Object.keys(dictionary), languages);
    for (const language of languages) {
      assert.deepEqual(Object.keys(dictionary[language]), Object.keys(dictionary.de));
      for (const [k, text] of Object.entries(dictionary[language])) {
        assert.ok(text.trim().length, language + ":" + k);
        assert.deepEqual(placeholderNames(text), placeholderNames(dictionary.de[k]), language + ":" + k);
      }
    }
  }
  for (const language of languages) {
    assert.deepEqual(Object.keys(ONBOARDING_GOAL_COPY[language]), GOALS.map(goal => goal.key));
    assert.ok(Object.values(ONBOARDING_GOAL_COPY[language]).every(({label,description}) => label.trim() && description.trim()));
  }
});

test("onboarding normalizes Arabic/Persian numbers and formats numbers in the selected locale", () => {
  assert.equal(parseOnboardingNumber("١٧٥٫٥"), 175.5);
  assert.equal(parseOnboardingNumber("۷۵٫۵"), 75.5);
  assert.equal(parseOnboardingNumber(" 75,5 "), 75.5);
  assert.equal(parseOnboardingNumber(""), null);
  assert.ok(Number.isNaN(parseOnboardingNumber("abc")));
  const expected = new Intl.NumberFormat("ar");
  const rendered = localizeBodyQuestText("ar", ONBOARDING_COPY.ar.step, { step: 2, total: 4 });
  assert.ok(rendered.includes(expected.format(2)) && rendered.includes(expected.format(4)));
});

test("only exact built-in challenge text is translated; custom admin content is kept", () => {
  const seed = { challenge_key: "start-7", title: CHALLENGE_COPY.de.weekTitle, description: CHALLENGE_COPY.de.weekText };
  assert.deepEqual(challengeCardCopy("fr", seed), { title: CHALLENGE_COPY.fr.weekTitle, description: CHALLENGE_COPY.fr.weekText });
  const custom = { ...seed, title: "Test-Challenge des Teams" };
  assert.equal(challengeCardCopy("fr", custom), custom);
  const otherKey = { ...seed, challenge_key: "custom" };
  assert.equal(challengeCardCopy("fr", otherKey), otherKey);
});
