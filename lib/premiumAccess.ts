import { getSupabase } from "@/lib/supabase";
import { matchesPremiumPlans, PREMIUM_LEVEL } from "@/lib/premiumPlans";

type PremiumStatus = { is_premium: boolean; premium_until: string | null };
const CODE_V2 = /^BQ2-[0-9A-F]{32}$/i;
const LEGACY_ARENA_CODE = /^[0-9A-F]{36}$/i;

function firstResult(value: unknown) {
  return Array.isArray(value) ? value[0] : value;
}

function readStatus(value: unknown): PremiumStatus {
  const row = firstResult(value) as Partial<PremiumStatus> | null;
  if (!row || typeof row.is_premium !== "boolean") {
    throw new Error("Premium-Status konnte nicht gelesen werden.");
  }
  return { is_premium: row.is_premium, premium_until: typeof row.premium_until === "string" ? row.premium_until : null };
}

export async function getPremiumStatus() {
  const sb = getSupabase();
  const result = await sb.rpc("bq_my_premium_status_v2");
  if (!result.error) return readStatus(result.data);
  if (!["PGRST202", "42883"].includes(result.error.code)) throw result.error;
  const legacy = await sb.rpc("bq_my_premium_status");
  if (legacy.error) throw legacy.error;
  return readStatus(legacy.data);
}

export async function premiumCashReady() {
  const sb = getSupabase();
  const [plans, minimumLevel] = await Promise.all([
    sb.rpc("bq_premium_cash_plans_v2"),
    sb.rpc("bq_premium_min_level_v2"),
  ]);
  return !plans.error && !minimumLevel.error && minimumLevel.data === PREMIUM_LEVEL && matchesPremiumPlans(plans.data);
}

export async function redeemPremiumCode(rawCode: string) {
  const code = rawCode.trim();
  const sb = getSupabase();
  if (CODE_V2.test(code)) {
    const { data, error } = await sb.rpc("bq_redeem_premium_code_v2", { p_code: code });
    if (error || firstResult(data) !== true) throw new Error("Code ungültig, abgelaufen oder nicht für dein Konto bestimmt.");
    return;
  }
  const { data, error } = await sb.rpc("bq_redeem_premium_code", { p_code: code });
  if (!error && firstResult(data) !== false) return;
  if (LEGACY_ARENA_CODE.test(code)) {
    const arena = await sb.rpc("arena_redeem_code", { p_code: code });
    if (!arena.error && firstResult(arena.data) === true) return;
  }
  throw new Error("Code ungültig, abgelaufen oder nicht für dein Konto bestimmt.");
}
