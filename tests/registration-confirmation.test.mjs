import test from "node:test";
import assert from "node:assert/strict";
import { readRegistrationCallback, resolveRegistrationConfirmation } from "../lib/registrationConfirmation.mjs";

const validHash = "#access_token=test-access&refresh_token=test-refresh&expires_in=3600&token_type=bearer&type=signup";
const ok = { error: null, data: { user: { email_confirmed_at: "2026-12-05T00:00:00Z" } } };
const implicit = readRegistrationCallback("", validHash);
const pkce = readRegistrationCallback("?code=synthetic-code", "");

test("direct navigation is neutral and never touches an existing account", async () => {
  assert.deepEqual(readRegistrationCallback("", ""), { kind: "none" });
  assert.equal(await resolveRegistrationConfirmation(readRegistrationCallback("?utm_source=test", "#example"), undefined), "none");
});

test("bad, expired, malformed, conflicting and non-signup callback inputs do not authenticate", async () => {
  for (const [search, hash] of [
    ["?error_code=otp_expired", validHash], ["?code=unused", "#error=access_denied"],
    ["", "#access_token=partial"], ["?code=", ""], ["?token_hash=unsupported", ""],
    ["?type=recovery&code=wrong-flow", ""], ["?code=conflict", validHash],
  ]) {
    assert.equal(await resolveRegistrationConfirmation(readRegistrationCallback(search, hash), undefined), "error");
  }
});

test("implicit signup requires successful processing, the matching token, and server-verified email", async () => {
  assert.deepEqual(implicit, { kind: "implicit", accessToken: "test-access" });
  const auth = {
    initialize: async () => ({ error: null }),
    getSession: async () => ({ error: null, data: { session: { access_token: "test-access" } } }),
    getUser: async token => { assert.equal(token, "test-access"); return ok; },
  };
  assert.equal(await resolveRegistrationConfirmation(implicit, auth), "ok");
  assert.equal(await resolveRegistrationConfirmation(implicit, { ...auth, initialize: async () => ({ error: new Error() }) }), "error");
  assert.equal(await resolveRegistrationConfirmation(implicit, { ...auth, getSession: async () => ({ data: { session: { access_token: "stored-other-session" } } }) }), "error");
  assert.equal(await resolveRegistrationConfirmation(implicit, { ...auth, getUser: async () => ({ data: { user: {} } }) }), "error");
  assert.equal(await resolveRegistrationConfirmation(implicit, { ...auth, getUser: async () => { throw new Error(); } }), "error");
});

test("PKCE requires a successful code exchange and is not confused with an old session", async () => {
  assert.deepEqual(pkce, { kind: "code", code: "synthetic-code" });
  const auth = {
    exchangeCodeForSession: async code => {
      assert.equal(code, "synthetic-code");
      return { data: { session: { access_token: "exchanged" } } };
    },
    getUser: async token => { assert.equal(token, "exchanged"); return ok; },
  };
  assert.equal(await resolveRegistrationConfirmation(pkce, auth), "ok");
  assert.equal(await resolveRegistrationConfirmation(pkce, { ...auth, exchangeCodeForSession: async () => ({ error: new Error() }) }), "error");
  assert.equal(await resolveRegistrationConfirmation(pkce, { ...auth, exchangeCodeForSession: async () => ({ data: { session: { access_token: "exchanged" }, redirectType: "recovery" } }) }), "error");
});
