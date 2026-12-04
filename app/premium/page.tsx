import Link from "next/link";
import { Shield } from "lucide-react";
import { PremiumPriceCards } from "@/components/PremiumPriceCards";
import { PREMIUM_LEVEL } from "@/lib/premiumPlans";

export const metadata = { title: "BodyQuest Premium · Preise und Freischaltung" };

export default function BodyQuestPremiumPage() {
  return <main className="mx-auto max-w-xl space-y-5 px-4 py-[max(2rem,env(safe-area-inset-top))]">
    <Link href="/" className="inline-flex py-2 text-sm text-accent underline underline-offset-2">Zur BodyQuest-Startseite</Link>
    <header>
      <p className="font-semibold uppercase tracking-widest text-accent">BodyQuest</p>
      <h1 className="mt-1 font-display text-4xl font-bold">Premium</h1>
      <p className="mt-2 text-muted">Level 1 bis {PREMIUM_LEVEL - 1} sind kostenlos. Premium ist für Level {PREMIUM_LEVEL} und höher vorgesehen.</p>
    </header>
    <section className="card space-y-3" aria-labelledby="premium-prices">
      <h2 id="premium-prices" className="flex items-center gap-2 text-xl font-semibold"><Shield aria-hidden="true" className="text-accent" size={20} /> Geplante Pakete</h2>
      <p className="text-sm text-accent">Die neuen Tarife können noch nicht gebucht werden.</p>
      <PremiumPriceCards />
      <p className="text-sm text-muted">Die Beträge gelten jeweils für die gesamte Laufzeit, nicht pro Monat. Vorgesehen sind einmalige Barzahlung und ein persönlicher Freischaltcode. Keine automatische Verlängerung und keine Online-Zahlung.</p>
    </section>
    <section className="card space-y-3">
      <h2 className="text-xl font-semibold">Du hast schon einen Code?</h2>
      <p className="text-sm text-muted">Vorhandene Codes und laufende Mitgliedschaften bleiben unverändert. Melde dich an und öffne in deinem Profil „Premium“.</p>
      <Link href="/profil" className="btn-primary w-full">Zu meinem Profil</Link>
    </section>
  </main>;
}
