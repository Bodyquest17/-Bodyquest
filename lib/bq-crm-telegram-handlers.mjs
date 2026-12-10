import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { makeReviewReminder, newPairingAttempt, pairingProposal } from "./bq-crm-telegram.mjs";

const PROJECT = "bodyquest";
const CONFIRM_TTL_MS = 5 * 60 * 1000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const WEBHOOK_SECRET = /^[A-Za-z0-9_-]{32,256}$/;
const NO = Object.freeze({ status: "skipped" });

function isOwner(actor) {
  return actor?.project === PROJECT && actor.admin === true && actor.owner === true &&
    actor.active === true && typeof actor.id === "string" && actor.id.length > 0;
}

function secretMatches(provided, expected) {
  if (typeof provided !== "string" || typeof expected !== "string" ||
    !WEBHOOK_SECRET.test(provided) || !WEBHOOK_SECRET.test(expected)) return false;
  const digest = value => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(provided), digest(expected));
}

/**
 * Unmounted, dependency-injected handlers. Credentials, HTTP response parsing,
 * persistence and Telegram transport belong to separately reviewed adapters.
 * No real transport is provided here.
 */
export function buildBodyQuestCrmHandlers(helpers = {}) {
  const {
    resolveAdmin, resolveConfiguredOwner, verifyScheduler, db, deliver, clock = Date.now,
    webhookSecret, enabled
  } = helpers;
  const on = enabled === true && typeof webhookSecret === "string" && WEBHOOK_SECRET.test(webhookSecret);
  const admin = async context => {
    const actor = await resolveAdmin(context);
    return isOwner(actor) ? actor : null;
  };
  const maybe = action => async input => {
    if (!on) return NO;
    try { return await action(input ?? {}); }
    // Never return account data, provider errors, tokens, or request details.
    catch { return NO; }
  };

  return {
    // POST with verified same-origin admin session and CSRF defense in resolveAdmin().
    issuePairing: maybe(async ({ context }) => {
      const owner = await admin(context);
      if (!owner) return NO;
      const attempt = newPairingAttempt({ enabled: true, owner, now: clock() });
      if (!attempt) return NO;
      if (await db.replaceUnusedPairingIfUnbound(attempt.privateRecord) !== true) return NO;
      return { status: "pairing-issued", token: attempt.token, expiresAt: attempt.privateRecord.expiresAt };
    }),

    // Verified transport secret, private chat only; successful ingress is still NOT opt-in.
    proposePairing: maybe(async ({ secret, update }) => {
      if (!secretMatches(secret, webhookSecret)) return NO;
      const owner = await resolveConfiguredOwner();
      if (!isOwner(owner)) return NO;
      const privateRecord = await db.readUnusedPairing(owner.id);
      const now = clock();
      const proposed = pairingProposal({ enabled: true, owner, privateRecord,
        verifiedPrivateUpdate: update, now });
      if (!proposed || !Number.isSafeInteger(now + CONFIRM_TTL_MS)) return NO;
      const claimed = await db.consumePairingAndStageIfUnbound({
        privateRecord, now, pending: { ...proposed, id: randomUUID(), expiresAt: now + CONFIRM_TTL_MS }
      });
      return claimed === true ? { status: "awaiting-owner-confirmation" } : NO;
    }),

    // ID comes from a separately authorized admin view, not from Telegram or a public callback.
    confirmPairing: maybe(async ({ context, pendingId, explicitlyOptedIn }) => {
      if (explicitlyOptedIn !== true || typeof pendingId !== "string" || !UUID.test(pendingId)) return NO;
      const owner = await admin(context);
      const now = clock();
      if (!owner || !Number.isSafeInteger(now) || now < 0) return NO;
      const confirmed = await db.confirmPendingIfUnbound({ ownerId: owner.id, pendingId, now });
      return confirmed === true ? { status: "connected" } : NO;
    }),

    // Trusted same-origin admin view; storage must project only the pairing lifecycle, no chat data.
    connectionStatus: maybe(async ({ context }) => {
      const owner = await admin(context);
      const now = clock();
      if (!owner || !Number.isSafeInteger(now) || now < 0) return NO;
      const snapshot = await db.readConnectionState({ project: PROJECT, ownerId: owner.id, now });
      if (snapshot?.project !== PROJECT || snapshot?.ownerId !== owner.id) return NO;
      if (snapshot.state === "disconnected") return { status: "disconnected" };
      if (snapshot.state === "connected" && typeof snapshot.bindingId === "string" && UUID.test(snapshot.bindingId)) {
        return { status: "connected", bindingId: snapshot.bindingId };
      }
      if (snapshot.state === "awaiting-confirmation" && typeof snapshot.pendingId === "string" &&
        UUID.test(snapshot.pendingId) && Number.isSafeInteger(snapshot.expiresAt) &&
        snapshot.expiresAt > now && snapshot.expiresAt - now <= CONFIRM_TTL_MS) {
        return { status: "awaiting-confirmation", pendingId: snapshot.pendingId, expiresAt: snapshot.expiresAt };
      }
      return NO;
    }),

    // POST only. The CAS binding ID prevents a stale page from revoking a newer pairing.
    revokePairing: maybe(async ({ context, bindingId, explicitlyDisconnected }) => {
      if (explicitlyDisconnected !== true || typeof bindingId !== "string" || !UUID.test(bindingId)) return NO;
      const owner = await admin(context);
      const now = clock();
      if (!owner || !Number.isSafeInteger(now) || now < 0) return NO;
      const revoked = await db.revokeCurrentBinding({
        project: PROJECT, ownerId: owner.id, expectedBindingId: bindingId, now
      });
      return revoked === true ? { status: "disconnected" } : NO;
    }),

    dispatch: maybe(async ({ context }) => {
      if (await verifyScheduler(context) !== true) return NO;
      const owner = await resolveConfiguredOwner();
      if (!isOwner(owner)) return NO;
      const now = clock();
      const { binding, queueHasPending } = await db.readDispatchSnapshot(owner.id);
      const action = makeReviewReminder({ enabled: true, owner, binding, queueHasPending, now });
      if (!action || typeof deliver !== "function") return NO;
      if (await db.claimIfStillEligible({
        ownerId: owner.id, binding, now, dedupeKey: action.dedupeKey
      }) !== true) return NO;
      // Attempt only once; do not retry an uncertain outcome. A claim stays consumed even on error.
      try {
        return await deliver(action.payload) === true ? { status: "sent" } : { status: "unconfirmed" };
      } catch {
        return { status: "unconfirmed" };
      }
    })
  };
}
