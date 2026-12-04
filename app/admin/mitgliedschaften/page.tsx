import { PageHeader } from "@/components/PageHeader";
import { PremiumPriceCards } from "@/components/PremiumPriceCards";
import PremiumCodeGenerator from "./PremiumCodeGenerator";

export const metadata = { title: "Admin · Mitgliedschaften" };

export default function Page() {
  return (
    <>
      <PageHeader title="Mitgliedschaften" />
      <section className="card mt-4 space-y-3" aria-labelledby="planned-package-heading">
        <h2 id="planned-package-heading" className="font-display text-xl font-semibold">Neue Premium-Tarife</h2>
        <PremiumPriceCards />
        <p className="text-sm text-muted">Noch nicht für die Codeausgabe freigegeben. Keine der neuen Laufzeiten oder Barzahlungen im bisherigen Generator erfassen.</p>
      </section>
      <details className="mt-4 rounded-xl border border-accent/20 p-3">
        <summary className="cursor-pointer font-semibold text-accent">Bisherigen Generator mit Alttarifen anzeigen</summary>
        <p className="mt-2 text-sm text-muted">Dieser Bereich zeigt die alten Tagestarife, nicht die neuen Monatspakete.</p>
        <PremiumCodeGenerator />
      </details>
    </>
  );
}
