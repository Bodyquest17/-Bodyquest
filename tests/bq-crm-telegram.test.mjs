import test from "node:test";
import assert from "node:assert/strict";
import { makeReviewReminder, newPairingAttempt, pairingProposal } from "../lib/bq-crm-telegram.mjs";

const owner = Object.freeze({ project: "bodyquest", admin: true, owner: true, active: true, id: "fixture-owner" });
const NOW = 3_600_000;
const init = { owner, enabled: true, now: NOW };
const update = (token, type = "private") => ({
  message: { text: "/start " + token, chat: { id: 987, type }, from: { id: 987, is_bot: false } }
});
const bind = { project: "bodyquest", ownerId: owner.id, chatId: "987", chatType: "private",
  verifiedAt: NOW, optedIn: true, revokedAt: null };
const go = { ...init, binding: bind, queueHasPending: true };

test("default, misspelled and string feature flags never pair or alert", () => {
  for (const enabled of [false, undefined, "true", 1, null]) {
    assert.equal(newPairingAttempt({ ...init, enabled }), null);
    assert.equal(makeReviewReminder({ ...go, enabled }), null);
  }
  assert.equal(makeReviewReminder(), null);
});
test("only active BodyQuest owner-admin is eligible", () => {
  for (const fields of [{ active: false }, { admin: false }, { owner: false }, { project: "wrong-project" }, { id: "" }]) {
    const target = { ...owner, ...fields };
    assert.equal(newPairingAttempt({ ...init, owner: target }), null);
    assert.equal(makeReviewReminder({ ...go, owner: target }), null);
  }
});
test("pair token is random and records contain only its hash", () => {
  const a = newPairingAttempt(init);
  const b = newPairingAttempt(init);
  assert.match(a.token, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(a.token, b.token);
  assert.equal(JSON.stringify(a.privateRecord).includes(a.token), false);
  assert.match(a.privateRecord.tokenHash, /^[a-f0-9]{64}$/);
});
test("valid private pairing creates pending state, not an opt-in", () => {
  const { token, privateRecord } = newPairingAttempt(init);
  const binding = pairingProposal({ ...init, privateRecord, verifiedPrivateUpdate: update(token) });
  assert.equal(binding.chatId, "987");
  assert.equal(binding.optedIn, false);
  assert.equal(makeReviewReminder({ ...go, binding }), null);
});
test("pair fails for groups, bots, different sender, missing or malformed IDs, wrong nonce", () => {
  const { token, privateRecord } = newPairingAttempt(init);
  const attempts = [update(token,"group"), update(token,"supergroup"), update(token,"channel"), update(token.slice(1)),
    update(token.replace(/^./, token[0] === "A" ? "B" : "A"))];
  for (const from of [{ id: 123, is_bot: false }, { id: 987, is_bot: true }, null]) {
    const a = update(token); a.message.from = from; attempts.push(a);
  }
  for (const id of [-987, 0, "987e0", undefined, "4503599627370496"]) {
    const a = update(token); a.message.chat.id = id; attempts.push(a);
  }
  for (const verifiedPrivateUpdate of attempts) {
    assert.equal(pairingProposal({ ...init, privateRecord, verifiedPrivateUpdate }), null);
  }
});
test("pair fails when expired, in the future, already used, or bound to other owner", () => {
  const { token, privateRecord } = newPairingAttempt(init);
  const a = { ...init, privateRecord, verifiedPrivateUpdate: update(token) };
  assert.equal(pairingProposal({ ...a, now: NOW - 1 }), null);
  assert.equal(pairingProposal({ ...a, now: NOW + 300_000 }), null);
  assert.equal(pairingProposal({ ...a, privateRecord: { ...privateRecord, usedAt: NOW } }), null);
  assert.equal(pairingProposal({ ...a, owner: { ...owner, id: "other" } }), null);
});
test("only explicitly opted-in, non-revoked, already verified private binding is accepted", () => {
  for (const fields of [{ optedIn: false }, { optedIn: "true" }, { revokedAt: NOW }, { revokedAt: undefined },
    { verifiedAt: NOW + 1 }, { verifiedAt: NaN }, { chatId: "-987" }, { chatId: "" },
    { ownerId: "wrong" }, { chatType: "group" }, { project: "wrong" }]) {
    assert.equal(makeReviewReminder({ ...go, binding: { ...bind, ...fields } }), null);
  }
});
test("queue must explicitly report a boolean positive", () => {
  for (const queueHasPending of [false, undefined, [], 1, { data: [] }]) {
    assert.equal(makeReviewReminder({ ...go, queueHasPending }), null);
  }
});
test("sender receives only generic German notice and canonical admin link", () => {
  const out = makeReviewReminder({ ...go, note: "MUST_NOT_LEAK", photo: "MUST_NOT_LEAK", memberId: "MUST_NOT_LEAK",
    url: "https://example.invalid", binding: { ...bind, note: "MUST_NOT_LEAK" } });
  assert.deepEqual(out.payload, {
    chat_id: "987", text: "BodyQuest: Im Admin-Bereich wartet etwas auf deine Prüfung.",
    protect_content: true, allow_paid_broadcast: false, link_preview_options: { is_disabled: true },
    reply_markup: { inline_keyboard: [[{ text: "BodyQuest-Admin öffnen", url: "https://body-quest.de/admin" }]] }
  });
  assert.equal(JSON.stringify(out).includes("MUST_NOT_LEAK"), false);
});
test("hourly key is stable and has no IDs; actual durability is caller responsibility", () => {
  const a = makeReviewReminder(go).dedupeKey;
  assert.equal(a, makeReviewReminder({ ...go, now: NOW + 3_599_999 }).dedupeKey);
  assert.notEqual(a, makeReviewReminder({ ...go, now: NOW + 3_600_000 }).dedupeKey);
  assert.equal(a.includes("987"), false);
});
