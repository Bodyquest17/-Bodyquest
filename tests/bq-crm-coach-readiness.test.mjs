import test from "node:test";
import assert from "node:assert/strict";
import { makeCoachReadiness } from "../lib/bq-crm-coach-readiness.mjs";

const ownerId = "16ad74eb-ea77-4eb9-9308-01cd00380000";
const origin = "https://bodyquest-pilot.invalid";
const simulatedToken = "123456789:" + "a".repeat(35);
const unavailable = { status: "unavailable" };
const config = { project: "bodyquest", environment: "isolated-staging", enabled: true, ownerId, origin, token: simulatedToken };
const owner = { project: "bodyquest", active: true, admin: true, owner: true, id: ownerId };
const telegram = { ok: true, result: { id: 12345, is_bot: true, username: "BodyQuestCoach_bot", can_join_groups: false } };
const passing = { ok: true, async json() { return telegram; } };

function request(headers = {}, method = "POST") {
  return new Request(origin + "/test", { method, headers: { origin, "sec-fetch-site": "same-origin", ...headers } });
}
function fixture({ cfg = {}, actor = owner, state = "disconnected", reply = passing } = {}) {
  const calls = [];
  const ready = makeCoachReadiness({
    configuration: { ...config, ...cfg },
    async verifyOwnerSession(req) { calls.push(["auth", req]); return actor; },
    async query(sql, params) {
      calls.push(["db", sql, params]);
      return { rows: [{ state, chatId: "protected-field", tokenHash: "protected-field" }] };
    },
    async fetchBot(url, options) { calls.push(["bot", url, options]); return reply; }
  });
  return { calls, ready };
}

test("unmounted default-off, wrong project, production, wrong origin configuration and missing token do nothing", async () => {
  for (const cfg of [{ enabled:false }, { project:"notdienst360" }, { environment:"production" },
    { origin: "http://bodyquest-pilot.invalid" }, { token:undefined }, { ownerId:"anything" }]) {
    const { ready, calls } = fixture({ cfg });
    assert.deepEqual(await ready(request()), unavailable);
    assert.deepEqual(calls, []);
  }
  assert.deepEqual(await makeCoachReadiness()(request()), unavailable);
});

test("cross-origin, missing fetch metadata, GET and opaque origins do not invoke authorization, DB or Telegram", async () => {
  for (const req of [request({ origin: "https://another.invalid" }), request({ origin:"null" }),
    request({ "sec-fetch-site": "same-site" }), request({ "sec-fetch-site":"" }), request({}, "GET")]) {
    const { ready, calls } = fixture();
    assert.deepEqual(await ready(req), unavailable);
    assert.deepEqual(calls, []);
  }
});

test("inactive user, normal admin, different owner, missing session and Notdienst owner never access DB or Telegram", async () => {
  for (const actor of [null, { ...owner, active:false }, { ...owner, owner:false }, { ...owner, id:"not uuid" },
    { ...owner, id:"26ad74eb-ea77-4eb9-9308-01cd00380000" }, { ...owner, project:"notdienst360" }]) {
    const { ready, calls } = fixture({ actor });
    assert.deepEqual(await ready(request()), unavailable);
    assert.deepEqual(calls.map(c => c[0]), ["auth"]);
  }
});

test("allowed states, exact bot, fixed read-only SQL, no private fields and no other Telegram operation", async () => {
  for (const state of ["disconnected","issued","awaiting-confirmation","connected"]) {
    const { ready, calls } = fixture({ state });
    assert.deepEqual(await ready(request()), { status:"ready-for-staging", connection: state });
    assert.deepEqual(calls.map(c => c[0]), ["auth","db","bot"]);
    assert.deepEqual(calls[1], ["db","select state from bq_crm_private.status($1::uuid)",[ownerId]]);
    assert.equal(calls[2][1], "https://api.telegram.org/bot" + simulatedToken + "/getMe");
    assert.equal(calls[2][2].redirect, "error");
    assert.equal(calls[2][2].signal.aborted, false);
  }
});

test("wrong exact bot, group policy unknown/enabled, non-bot, provider failures and bad data all fail closed", async () => {
  for (const patch of [{ username:"BodyQuestCoach_copy_bot" }, { username:"Notdienst360_Einsatz_Bot" }, { can_join_groups:true },
    { can_join_groups:undefined }, { is_bot:false }]) {
    const { ready } = fixture({reply:{ ok:true, async json() { return { ...telegram, result:{ ...telegram.result, ...patch } }; } }});
    assert.deepEqual(await ready(request()), unavailable);
  }
  const rejected = fixture({reply:{ ok:true, async json() { throw new Error(simulatedToken); } }});
  assert.deepEqual(await rejected.ready(request()), unavailable);
  const badState = fixture({state:"state-injected"});
  assert.deepEqual(await badState.ready(request()), unavailable);
  assert.deepEqual(badState.calls.map(c=>c[0]), ["auth","db"]);
});
