import { randomBytes, createHash, timingSafeEqual } from "node:crypto";

const ADMIN_URL = "https://body-quest.de/admin";
const PROJECT = "bodyquest";
const WINDOW_MS = 60 * 60 * 1000;
const PAIR_TTL_MS = 5 * 60 * 1000;
const TOKEN = /^[A-Za-z0-9_-]{43}$/;
const HEX = /^[0-9a-f]{64}$/;
const MAX_TELEGRAM_ID = (2n ** 52n) - 1n;
const GENERIC_MESSAGE = "BodyQuest: Im Admin-Bereich wartet etwas auf deine Prüfung.";

function chatId(value) {
  const string = typeof value === "number" && Number.isSafeInteger(value) ? String(value) : value;
  return typeof string === "string" && /^[1-9][0-9]{0,15}$/.test(string) &&
    BigInt(string) <= MAX_TELEGRAM_ID ? string : null;
}

function isOwner(owner) {
  // All owner fields must come from the trusted app; never derive them from a browser or request body.
  return owner?.project === PROJECT && owner?.admin === true && owner?.owner === true &&
    owner?.active === true && typeof owner?.id === "string" && owner.id.length > 0;
}

function hash(token) {
  return createHash("sha256").update(PROJECT + ":telegram:" + token).digest("hex");
}

export function newPairingAttempt({ enabled, owner, now = Date.now() } = {}) {
  if (enabled !== true || !isOwner(owner) || !validTime(now) || !validTime(now + PAIR_TTL_MS)) return null;
  const token = randomBytes(32).toString("base64url");
  return {
    token,
    privateRecord: {
      project: PROJECT,
      ownerId: owner.id,
      tokenHash: hash(token),
      createdAt: now,
      expiresAt: now + PAIR_TTL_MS,
      usedAt: null
    }
  };
}

function validTime(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

/**
 * Validates the pairing proposal, but does not consume it or opt in.
 * Call only after secret-verified Telegram ingress. The storage adapter must
 * atomically consume the challenge and save a pending (not opted-in) binding.
 */
export function pairingProposal({ enabled, owner, privateRecord, verifiedPrivateUpdate, now = Date.now() } = {}) {
  if (enabled !== true || !isOwner(owner) || !validTime(now) ||
    privateRecord?.project !== PROJECT || privateRecord?.ownerId !== owner.id ||
    privateRecord.usedAt !== null || !validTime(privateRecord.createdAt) ||
    privateRecord.expiresAt !== privateRecord.createdAt + PAIR_TTL_MS ||
    now < privateRecord.createdAt || now >= privateRecord.expiresAt ||
    typeof privateRecord.tokenHash !== "string" || !HEX.test(privateRecord.tokenHash)) return null;
  const message = verifiedPrivateUpdate?.message;
  const id = chatId(message?.chat?.id);
  if (!id || message.chat.type !== "private" || chatId(message.from?.id) !== id ||
    message.from?.is_bot !== false || typeof message.text !== "string") return null;
  const token = message.text.startsWith("/start ") ? message.text.slice(7) : "";
  if (!TOKEN.test(token) || !timingSafeEqual(Buffer.from(hash(token), "hex"),
    Buffer.from(privateRecord.tokenHash, "hex"))) return null;
  return { project: PROJECT, ownerId: owner.id, chatId: id, chatType: "private",
    verifiedAt: now, optedIn: false, revokedAt: null };
}

/**
 * Pure server-side projection of a queue-presence digest. Does not read data
 * or send to Telegram. Never pass proof objects or other member data here.
 * Caller must atomically claim dedupeKey in durable storage before sending.
 */
export function makeReviewReminder({ enabled, owner, binding, queueHasPending, now = Date.now() } = {}) {
  if (enabled !== true || !isOwner(owner) || !validTime(now) || queueHasPending !== true ||
    binding?.project !== PROJECT || binding?.ownerId !== owner.id ||
    binding?.chatType !== "private" || binding?.optedIn !== true ||
    binding.revokedAt !== null || !validTime(binding.verifiedAt) ||
    binding.verifiedAt > now) return null;
  const id = chatId(binding.chatId);
  if (!id) return null;
  return {
    // No customer info, queue size, chat ID or sensitive tokens in the dedupe key.
    dedupeKey: PROJECT + ":review-digest:" + Math.floor(now / WINDOW_MS),
    payload: {
      chat_id: id,
      text: GENERIC_MESSAGE,
      link_preview_options: { is_disabled: true },
      protect_content: true,
      allow_paid_broadcast: false,
      reply_markup: { inline_keyboard: [[{ text: "BodyQuest-Admin öffnen", url: ADMIN_URL }]] }
    }
  };
}
