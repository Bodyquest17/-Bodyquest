import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

async function importHelper(relativePath) {
  const source = readFileSync(new URL(relativePath, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } });
  return import("data:text/javascript;base64," + Buffer.from(outputText).toString("base64"));
}

const { ACCOUNT_COPY, authProblem } = await importHelper("../lib/account-copy.ts");
const { HOME_LANGUAGE_OPTIONS, homeDirection } = await importHelper("../lib/home-locale.ts");

test("auth and member navigation have complete copy for every homepage language", () => {
  const ordered = HOME_LANGUAGE_OPTIONS.map(([code]) => code);
  const keys = Object.keys(ACCOUNT_COPY.de).sort();
  assert.equal(ordered.length, 10);
  assert.deepEqual(Object.keys(ACCOUNT_COPY), ordered);
  assert.ok(keys.length >= 35);
  for (const [locale, copy] of Object.entries(ACCOUNT_COPY)) {
    assert.deepEqual(Object.keys(copy).sort(), keys, locale);
    assert.ok(Object.values(copy).every(line => line.trim().length > 0), locale);
  }
  assert.equal(homeDirection("ar"), "rtl");
  assert.match(ACCOUNT_COPY.ar.createAccount, /\p{Script=Arabic}/u);
  assert.match(ACCOUNT_COPY.uk.email, /\p{Script=Cyrillic}/u);
});

test("backend auth failures map to stable localized keys rather than exposing raw messages", () => {
  assert.equal(authProblem({ code: "invalid_credentials" }, "signInError"), "credentials");
  assert.equal(authProblem({ code: "email_not_confirmed" }, "signInError"), "notVerified");
  assert.equal(authProblem({ status: 429 }, "registerError"), "rateLimited");
  assert.equal(authProblem({ code: "over_email_send_rate_limit" }, "registerError"), "rateLimited");
  assert.equal(authProblem({ status: 503 }, "registerError"), "unavailable");
  assert.equal(authProblem(new Error("internal details"), "registerError"), "registerError");
});
