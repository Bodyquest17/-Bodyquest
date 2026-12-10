import { timingSafeEqual } from "node:crypto";

const PROJECT = "bodyquest";
const EXPECTED_BOT = "bodyquestcoach_bot";
const UUID = /^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
const BOT_TOKEN = /^[1-9]\d{0,15}:[A-Za-z0-9_-]{30,64}$/;
const NO = Object.freeze({ status: "unavailable" });
const STATES = new Set(["disconnected", "issued", "awaiting-confirmation", "connected"]);
const STATUS_QUERY = "select state from bq_crm_private.status($1::uuid)";

/**
 * Unmounted staging pilot. No writer, public route, webhook or message transport.
 * Configuration and injected authorization/DB ports belong only to trusted
 * server composition. Do not use the stock Admin layout as authorization.
 */
export function makeCoachReadiness({ configuration, verifyOwnerSession, query, fetchBot } = {}) {
  const { project, environment, enabled, origin, ownerId, token } = configuration ?? {};
  const configuredOrigin = typeof origin === "string" && safeOrigin(origin);
  const on = project === PROJECT && environment === "isolated-staging" && enabled === true &&
    configuredOrigin && UUID.test(ownerId) && BOT_TOKEN.test(token) &&
    [verifyOwnerSession, query, fetchBot].every(port => typeof port === "function");

  return async request => {
    if (!on) return NO;
    try {
      // Fixed server-configured origin, never trust Host/forwarded headers. The
      // endpoint, if separately reviewed and mounted, must be POST + no-store.
      if (request?.method !== "POST" || request.headers?.get("origin") !== origin ||
        request.headers?.get("sec-fetch-site") !== "same-origin") return NO;
      // The port must cryptographically verify the session, re-read owner
      // entitlement and assert project; request form/metadata is not authority.
      const actor = await verifyOwnerSession(request);
      if (actor?.project !== PROJECT || actor.active !== true || actor.admin !== true ||
        actor.owner !== true || !sameId(actor.id, ownerId)) return NO;

      // Never use service_role or an unrestricted Postgres/SQL editor client.
      // A separately provisioned restricted principal/connection is a blocker.
      const result = await query(STATUS_QUERY, [ownerId]);
      if (result?.rows?.length !== 1 || !STATES.has(result.rows[0]?.state)) return NO;

      // Exact read-only identity check, never setWebhook/getUpdates/send. No
      // redirects or token disclosure in exceptions, responses, telemetry.
      const response = await fetchBot("https://api.telegram.org/bot" + token + "/getMe", {
        method: "POST",
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(4500)
      });
      if (response?.ok !== true) return NO;
      const body = await response.json();
      const bot = body?.result;
      if (body?.ok !== true || bot?.is_bot !== true ||
        typeof bot.username !== "string" || bot.username.toLowerCase() !== EXPECTED_BOT ||
        bot.can_join_groups !== false) return NO;
      return { status: "ready-for-staging", connection: result.rows[0].state };
    } catch { return NO; }
  };
}

function safeOrigin(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.origin === value;
  } catch { return false; }
}

function sameId(a, b) {
  if (typeof a !== "string" || !UUID.test(a)) return false;
  return timingSafeEqual(Buffer.from(a.toLowerCase()), Buffer.from(b.toLowerCase()));
}
