import { formatPremiumPrice, PREMIUM_PLANS } from "@/lib/premiumPlans";

export function PremiumPriceCards() {
  return (
    <ul className="grid gap-2 min-[420px]:grid-cols-3" aria-label="Geplante Premium-Preise">
      {PREMIUM_PLANS.map(plan => (
        <li key={plan.months} className="flex items-center justify-between gap-2 rounded-xl border border-accent/25 bg-accent/5 px-3 py-2.5 min-[420px]:block">
          <span className="text-sm text-paper">{plan.label}</span>
          <strong className="block whitespace-nowrap text-lg tabular-nums text-accent">{formatPremiumPrice(plan.amountCents)}</strong>
        </li>
      ))}
    </ul>
  );
}
