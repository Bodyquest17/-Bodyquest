import test from "node:test";
import assert from "node:assert/strict";
import { buildBodyQuestCrmHandlers } from "../lib/bq-crm-telegram-handlers.mjs";

const owner = Object.freeze({ project: "bodyquest", active: true, admin: true, owner: true, id: "fixture-owner" });
const adminSession = Symbol("verified admin session");
const schedule = Symbol("verified scheduler invocation");
const ingress = "s".repeat(32);
const skip = { status: "skipped" };
const update = (token, type = "private") => ({
  message: { text: "/start " + token, chat: { id: 987, type }, from: { id: 987, is_bot: false } }
});

function fixture(options = {}) {
  const state = { now: 3_600_000, owner, record: null, pending: null, binding: null, queue: true,
    claimed: new Set(), transport: [], counters: {} };
  const db = {
    async replaceUnusedPairingIfUnbound(record) {
      if (state.binding && state.binding.revokedAt === null) return false;
      state.record = record;
      state.pending = null;
      return true;
    },
    async readUnusedPairing(ownerId) {
      state.counters.readPair = (state.counters.readPair ?? 0) + 1;
      return state.record?.ownerId === ownerId ? structuredClone(state.record) : null;
    },
    async consumePairingAndStageIfUnbound({ privateRecord, now, pending }) {
      if (!state.record || state.record.usedAt !== null || state.record.expiresAt <= now ||
        state.record.tokenHash !== privateRecord.tokenHash || state.pending ||
        (state.binding && state.binding.revokedAt === null)) return false;
      state.record.usedAt = now;
      state.pending = pending;
      return true;
    },
    async confirmPendingIfUnbound({ ownerId, pendingId, now }) {
      const p = state.pending;
      if (!p || p.ownerId !== ownerId || p.id !== pendingId || p.expiresAt <= now ||
        (state.binding && state.binding.revokedAt === null)) return false;
      const { id, expiresAt, ...rest } = p;
      state.binding = { ...rest, id, optedIn: true };
      state.pending = null;
      return true;
    },
    async readConnectionState({ project, ownerId, now }) {
      state.counters.status = (state.counters.status ?? 0) + 1;
      const common = { project, ownerId };
      const b = state.binding;
      if (b?.ownerId === ownerId && b.revokedAt === null) {
        return { ...common, state: "connected", bindingId: b.id, chatId: b.chatId };
      }
      const p = state.pending;
      if (p?.ownerId === ownerId && p.expiresAt > now) {
        return { ...common, state: "awaiting-confirmation", pendingId: p.id, expiresAt: p.expiresAt,
          internal: { chatId: p.chatId, tokenHash: state.record.tokenHash } };
      }
      return { ...common, state: "disconnected" };
    },
    async revokeCurrentBinding({ project, ownerId, expectedBindingId, now }) {
      const b = state.binding;
      if (b?.project !== project || b?.ownerId !== ownerId || b?.revokedAt !== null ||
        b.id !== expectedBindingId || state.owner.active !== true) return false;
      state.binding = { project, ownerId, id: b.id, revokedAt: now, optedIn: false };
      state.record = null;
      state.pending = null;
      return true;
    },
    async readDispatchSnapshot(ownerId) {
      return { binding: structuredClone(state.binding), queueHasPending: state.queue === true };
    },
    async claimIfStillEligible({ ownerId, binding, dedupeKey }) {
      if (state.owner?.active !== true || state.binding?.ownerId !== ownerId ||
        state.binding?.revokedAt !== null || state.binding?.id !== binding.id || state.binding?.chatId !== binding.chatId ||
        state.queue !== true || state.claimed.has(dedupeKey)) return false;
      state.claimed.add(dedupeKey);
      return true;
    }
  };
  if (options.wrapDb) options.wrapDb(db, state);
  const api = buildBodyQuestCrmHandlers({ enabled: true, webhookSecret: ingress, clock: () => state.now, db,
    resolveAdmin: async context => context === adminSession ? state.owner : null,
    resolveConfiguredOwner: async () => state.owner, verifyScheduler: async context => context === schedule,
    deliver: async payload => {
      state.transport.push(payload);
      if (options.failTransport) throw Error("never expose transport details");
      return true;
    }, ...options.helpers
  });
  return { api, state };
}

async function pair({ api, state }) {
  const { token } = await api.issuePairing({ context: adminSession });
  assert.equal((await api.proposePairing({ secret: ingress, update: update(token) })).status,
    "awaiting-owner-confirmation");
  assert.equal((await api.confirmPairing({ context: adminSession, pendingId: state.pending.id,
    explicitlyOptedIn: true })).status, "connected");
}

test("default-off and invalid configuration produce no actions or adapter calls", async () => {
  const prepared = fixture({ helpers: { enabled: undefined } });
  for (const fn of Object.values(prepared.api)) assert.deepEqual(await fn({ context: adminSession }), skip);
  assert.deepEqual(prepared.state.counters, {});
  const bad = fixture({ helpers: { webhookSecret: "tiny" } });
  assert.deepEqual(await bad.api.issuePairing({ context: adminSession }), skip);
});
test("request bodies do not confer BodyQuest owner or scheduler authority", async () => {
  const { api, state } = fixture();
  assert.deepEqual(await api.issuePairing({ context: { owner: true, admin: true }, owner }), skip);
  assert.deepEqual(await api.dispatch({ context: { scheduled: true } }), skip);
  assert.equal(state.record, null);
  assert.equal(state.transport.length, 0);
});
test("wrong webhook secret does not read pairing store, group rejected with proper secret", async () => {
  const { api, state } = fixture();
  const { token } = await api.issuePairing({ context: adminSession });
  assert.deepEqual(await api.proposePairing({ secret: "x".repeat(32), update: update(token) }), skip);
  assert.equal(state.counters.readPair, undefined);
  assert.deepEqual(await api.proposePairing({ secret: ingress, update: update(token,"group") }), skip);
  assert.equal(state.pending, null);
});
test("an atomic pending proposal can be accepted only by logged-in owner, explicitly", async () => {
  const { api, state } = fixture();
  const { token } = await api.issuePairing({ context: adminSession });
  const a = { secret: ingress, update: update(token) };
  const results = await Promise.all([api.proposePairing(a),api.proposePairing(a)]);
  assert.equal(results.filter(x => x.status === "awaiting-owner-confirmation").length, 1);
  assert.equal(JSON.stringify(results).includes("987"), false);
  assert.equal(state.pending.optedIn, false);
  assert.deepEqual(await api.dispatch({ context: schedule }), skip);
  const confirm = { pendingId: state.pending.id, explicitlyOptedIn: true, context: adminSession };
  assert.deepEqual(await api.confirmPairing({ ...confirm, context: {} }), skip);
  assert.deepEqual(await api.confirmPairing({ ...confirm, explicitlyOptedIn: "true" }), skip);
  assert.equal((await api.confirmPairing(confirm)).status, "connected");
  assert.deepEqual(await api.confirmPairing(confirm), skip);
});
test("confirmation expires; already-connected owner cannot silently replace the binding", async () => {
  const f = fixture();
  const { token } = await f.api.issuePairing({ context: adminSession });
  await f.api.proposePairing({ secret: ingress, update: update(token) });
  f.state.now += 300_000;
  assert.deepEqual(await f.api.confirmPairing({ context: adminSession, pendingId: f.state.pending.id,
    explicitlyOptedIn: true }), skip);
  await pair(f);
  assert.deepEqual(await f.api.issuePairing({ context: adminSession }), skip);
});
test("concurrent dispatch claims one digest and sends one sanitized mock payload", async () => {
  const f = fixture();
  await pair(f);
  const results = await Promise.all(Array.from({ length: 10 }, () => f.api.dispatch({ context: schedule })));
  assert.equal(results.filter(x => x.status === "sent").length, 1);
  assert.equal(f.state.transport.length, 1);
  const [notice] = f.state.transport;
  assert.equal(notice.chat_id, "987");
  assert.match(notice.text, /^BodyQuest:/);
  assert.equal(notice.allow_paid_broadcast, false);
  assert.match(JSON.stringify(notice), /https:\/\/body-quest\.de\/admin/);
  assert.equal(JSON.stringify(notice).includes(owner.id), false);
});
test("revoked and disabled owners and empty or unreadable queues yield no transport", async () => {
  for (const change of [s => s.binding.revokedAt = s.now, s => s.owner = { ...owner, active: false },
    s => s.queue = false, s => s.queue = "unknown"]) {
    const f = fixture();
    await pair(f);
    change(f.state);
    assert.deepEqual(await f.api.dispatch({ context: schedule }), skip);
    assert.equal(f.state.transport.length, 0);
  }
  const f = fixture({ wrapDb: db => { db.readDispatchSnapshot = async () => { throw Error("private data"); }; } });
  await pair(f);
  assert.deepEqual(await f.api.dispatch({ context: schedule }), skip);
  assert.equal(f.state.transport.length, 0);
});
test("revocation or empty queue winning between read and claim prevents any delivery", async () => {
  const f = fixture({ wrapDb: (db, s) => {
    const original = db.claimIfStillEligible.bind(db);
    db.claimIfStillEligible = args => { s.binding.revokedAt = s.now; return original(args); };
  } });
  await pair(f);
  assert.deepEqual(await f.api.dispatch({ context: schedule }), skip);
  assert.equal(f.state.transport.length, 0);
});
test("unknown delivery outcome retains claim and does not retry or disclose details", async () => {
  const f = fixture({ failTransport: true });
  await pair(f);
  assert.deepEqual(await f.api.dispatch({ context: schedule }), { status: "unconfirmed" });
  assert.deepEqual(await f.api.dispatch({ context: schedule }), skip);
  assert.equal(f.state.transport.length, 1);
});

test("owner can see a minimal lifecycle and explicitly revoke; no Telegram message escapes", async () => {
  const { api, state } = fixture();
  const context = adminSession;
  assert.deepEqual(await api.connectionStatus({ context: {}, owner }), skip);
  assert.equal(state.counters.status, undefined);
  assert.deepEqual(await api.connectionStatus({ context }), { status: "disconnected" });
  const { token } = await api.issuePairing({ context });
  await api.proposePairing({ secret: ingress, update: update(token) });
  const { id: pendingId, expiresAt } = state.pending;
  assert.deepEqual(await api.connectionStatus({ context }), { status: "awaiting-confirmation", pendingId, expiresAt });
  await api.confirmPairing({ context, pendingId, explicitlyOptedIn: true });
  const { status, bindingId } = await api.connectionStatus({ context });
  assert.equal(status, "connected");
  assert.deepEqual(await api.connectionStatus({ context }), { status, bindingId });
  for (const invalid of [{ context: {} }, { explicitlyDisconnected: "true" }, { bindingId: "987" }]) {
    assert.deepEqual(await api.revokePairing({ context, bindingId, explicitlyDisconnected: true, ...invalid }), skip);
  }
  assert.deepEqual(await api.revokePairing({ context, bindingId, explicitlyDisconnected: true }), { status: "disconnected" });
  assert.equal(state.binding.chatId, undefined);
  assert.equal(state.record, null);
  assert.deepEqual(await api.connectionStatus({ context }), { status: "disconnected" });
  assert.deepEqual(await api.dispatch({ context: schedule }), skip);
  assert.equal(state.transport.length, 0);
});

test("re-pair is explicit and a stale page cannot revoke the newer binding", async () => {
  const f = fixture();
  await pair(f);
  const context = adminSession;
  const { bindingId } = await f.api.connectionStatus({ context });
  await f.api.revokePairing({ context, bindingId, explicitlyDisconnected: true });
  await pair(f);
  const current = await f.api.connectionStatus({ context });
  assert.notEqual(current.bindingId, bindingId);
  assert.deepEqual(await f.api.revokePairing({ context, bindingId, explicitlyDisconnected: true }), skip);
  assert.deepEqual(await f.api.connectionStatus({ context }), current);
});

test("bodyquest status never accepts cross-owner, cross-project or expired reads", async () => {
  for (const snapshot of [
    { project: "notdienst360", ownerId: owner.id, state: "disconnected" },
    { project: owner.project, ownerId: "someone-else", state: "disconnected" },
    { project: owner.project, ownerId: owner.id, state: "awaiting-confirmation",
      pendingId: "a1b2c3d4-1234-4123-a123-123456789012", expiresAt: 3_600_000 },
    { project: owner.project, ownerId: owner.id, state: "connected", bindingId: "bad" }
  ]) {
    const f = fixture({ wrapDb: db => { db.readConnectionState = async () => snapshot; } });
    assert.deepEqual(await f.api.connectionStatus({ context: adminSession }), skip);
  }
});

test("a revocation racing before dispatch claim yields zero transport calls", async () => {
  let api;
  const f = fixture({ wrapDb: db => {
    const claim = db.claimIfStillEligible;
    db.claimIfStillEligible = async args => {
      await api.revokePairing({ context: adminSession, bindingId: args.binding.id, explicitlyDisconnected: true });
      return claim(args);
    };
  } });
  api = f.api;
  await pair(f);
  assert.deepEqual(await api.dispatch({ context: schedule }), skip);
  assert.equal(f.state.transport.length, 0);
});
