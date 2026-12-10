import { createHash, timingSafeEqual } from "node:crypto";

const PROJECT = "bodyquest";
const SECRET = /^[A-Za-z0-9_-]{32,256}$/;
const TELEGRAM_ID = /^[1-9][0-9]{0,15}$/;
const MAX_TG_ID = 2 ** 52 - 1;
const ADMIN_URL = "https://body-quest.de/admin";

const HELP = "BodyQuest-Hilfe: /quests erklärt Quests, /tipps gibt dir Ideen zum Dranbleiben und /nachweis erklärt die Einreichung. Persönliche Fortschritte siehst du nur in BodyQuest.";
const ANSWERS = Object.freeze({
  quests: "Quests sind Aufgaben in BodyQuest. Öffne eine Quest in der App, um ihre Regeln und den nötigen Nachweis zu sehen. Maßgeblich ist immer das, was in der Quest steht.",
  tipps: "Such dir zuerst eine überschaubare Quest aus. Lies die Bedingungen vor dem Start und plane einen Termin ein, der in deinen Alltag passt. Wenn ein Nachweis verlangt wird, reiche ihn direkt in BodyQuest ein.",
  nachweis: "Öffne die passende Quest in BodyQuest und folge den Hinweisen zur Einreichung. Den Prüfstatus findest du in der App. Bitte keine Fotos, Videos oder persönlichen Angaben in diesem Chat schicken."
});
const PRIVATE = Object.freeze({
  admin: "Öffne den BodyQuest-Adminbereich und melde dich dort an.",
  pruefung: "Nachweise kannst du ausschließlich im geschützten BodyQuest-Adminbereich ansehen und bearbeiten. Ich zeige hier keine Einreichungen und entscheide nicht über Freigaben.",
  erinnerungen: "Private Hinweise sagen dir nur, dass im Admin-Bereich etwas zu prüfen ist. Verbinde oder widerrufe dein Telegram-Konto über die geschützte BodyQuest-Verwaltung. Ob du Ton oder Push bekommst, hängt von Telegram auf deinem Gerät ab."
});
const FAQ_COMMANDS = new Map([
  ["/start", "help"], ["/help", "help"], ["/hilfe", "help"], ["/quests", "quests"], ["/aufgaben", "quests"],
  ["/tipps", "tipps"], ["/nachweis", "nachweis"]
]);
const FAQ_QUESTIONS = new Map([
  ["was sind quests", "quests"], ["was ist eine quest", "quests"], ["wie funktionieren quests", "quests"],
  ["wie funktionieren aufgaben", "quests"], ["wie reiche ich einen nachweis ein", "nachweis"],
  ["hast du quest tipps", "tipps"], ["tipps für quests", "tipps"]
]);
const OWNER_COMMANDS = new Map([
  ["/admin", "admin"], ["/pruefung", "pruefung"], ["/nachweise", "pruefung"], ["/erinnerungen", "erinnerungen"]
]);
const UNKNOWN = "Dazu kann ich hier nichts Individuelles prüfen. Mit /help siehst du die Themen, bei denen ich helfen kann. Bitte keine persönlichen Angaben oder Dateien senden.";

function isSecret(value) {
  return typeof value === "string" && value.length >= 32 && value.length <= 256 && SECRET.test(value);
}
function equalSecret(a, b) {
  if (!isSecret(a) || !isSecret(b)) return false;
  const digest = s => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(a), digest(b));
}
function telegramId(value) {
  const id = typeof value === "number" && Number.isSafeInteger(value) ? String(value) : value;
  return typeof id === "string" && TELEGRAM_ID.test(id) && Number(id) <= MAX_TG_ID ? id : null;
}
function hasOwnerScope(state, id, now) {
  const { owner, binding } = state ?? {};
  return Number.isSafeInteger(now) && now >= 0 &&
    owner?.project === PROJECT && owner.active === true && owner.admin === true && owner.owner === true &&
    typeof owner.id === "string" && owner.id.length > 0 &&
    binding?.project === PROJECT && binding.ownerId === owner.id && binding.optedIn === true &&
    binding.chatType === "private" && telegramId(binding.chatId) === id && binding.revokedAt === null &&
    Number.isSafeInteger(binding.verifiedAt) && binding.verifiedAt >= 0 && binding.verifiedAt <= now;
}
function body(chatId, text, withAdmin = false) {
  return {
    chat_id: chatId, text, link_preview_options: { is_disabled: true }, protect_content: true,
    allow_paid_broadcast: false,
    ...(withAdmin ? { reply_markup: { inline_keyboard: [[{ text: "BodyQuest-Admin öffnen", url: ADMIN_URL }]] } } : {})
  };
}

/**
 * Unmounted command resolver, no data reads other than the injected optional owner binding check.
 * Ingress must pass the real Telegram webhook secret header, not a value from the JSON.
 * Never echo the user's text. Never send or mutate anything here.
 */
export function buildBodyQuestFaqResponder({ enabled, webhookSecret, readOwnerScope, clock = Date.now } = {}) {
  const on = enabled === true && isSecret(webhookSecret);
  return async ({ secret, update } = {}) => {
    if (!on || !equalSecret(secret, webhookSecret)) return null;
    const message = update?.message; // No edited updates, callbacks, inline actions or group replies.
    const chat = telegramId(message?.chat?.id);
    if (!chat || message.chat.type !== "private" || telegramId(message.from?.id) !== chat ||
      message.from?.is_bot !== false || message.via_bot || message.forward_origin ||
      typeof message.text !== "string" || message.text.length > 250) return null;
    const input = message.text.normalize("NFC").trim().toLowerCase();
    if (!input || /^\/start\s+/.test(input)) return null; // Pairing belongs to the separate pairing handler.
    const faq = FAQ_COMMANDS.get(input) ?? FAQ_QUESTIONS.get(input.replace(/[?.!]+$/, ""));
    if (faq) return body(chat, faq === "help" ? HELP : ANSWERS[faq]);
    const privateCommand = OWNER_COMMANDS.get(input);
    if (!privateCommand) return body(chat, UNKNOWN);
    if (typeof readOwnerScope !== "function") return body(chat, UNKNOWN);
    try {
      // The resolver returns only owner/binding facts, never proof objects or customer data.
      return hasOwnerScope(await readOwnerScope(chat), chat, clock())
        ? body(chat, PRIVATE[privateCommand], true)
        : body(chat, UNKNOWN);
    } catch { return body(chat, UNKNOWN); }
  };
}
