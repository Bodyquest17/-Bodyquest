export const PREMIUM_LEVEL = 6;

// Non-bookable package display only. The existing code generator, payments and membership terms are separate.
export const PREMIUM_PLANS = [
  { months: 3, amountCents: 999, label: "3 Monate" },
  { months: 6, amountCents: 2999, label: "6 Monate" },
  { months: 12, amountCents: 4999, label: "12 Monate" },
] as const;

export type PremiumPlan = (typeof PREMIUM_PLANS)[number];
export type PremiumMonths = PremiumPlan["months"];

export const formatPremiumPrice = (amountCents: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(amountCents / 100);

export function matchesPremiumPlans(value: unknown): boolean {
  if (!Array.isArray(value) || value.length !== PREMIUM_PLANS.length) return false;
  return PREMIUM_PLANS.every(plan => value.some(row =>
    row && typeof row === "object" && row.months === plan.months && row.amount_cents === plan.amountCents
  ));
}
