"use client";

import { useEffect, useState } from "react";
import { getPremiumStatus, premiumCashReady, redeemPremiumCode } from "@/lib/premiumAccess";
import { formatPremiumPrice, PREMIUM_LEVEL, PREMIUM_PLANS } from "@/lib/premiumPlans";

type Status = Awaited<ReturnType<typeof getPremiumStatus>>;

export default function PremiumUnlock({
  contactEmail = "", onRedeemed,
}: { contactEmail?: string; onRedeemed?: () => void | Promise<void> }) {
  const [status, setStatus] = useState<Status | null>(null);
  const [ready, setReady] = useState<boolean | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let current = true;
    void getPremiumStatus().then(result => { if (current) setStatus(result); })
      .catch(() => { if (current) setMessage("Premium-Status konnte nicht geladen werden."); });
    void premiumCashReady().then(result => { if (current) setReady(result); })
      .catch(() => { if (current) setReady(false); });
    return () => { current = false; };
  }, []);

  async function redeem() {
    if (!code.trim() || busy) return;
    setBusy(true);
    setMessage("");
    try {
      await redeemPremiumCode(code);
      setCode("");
      setMessage("Dein Code wurde angenommen.");
      await Promise.allSettled([getPremiumStatus().then(setStatus), Promise.resolve().then(onRedeemed)]);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Code konnte nicht geprüft werden. Bitte versuche es erneut.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card space-y-4 border border-accent/30" aria-label="Premium freischalten">
      <div>
        <p className="text-xs font-bold tracking-widest text-accent">BODYQUEST PREMIUM</p>
        <h2 className="text-2xl font-bold">Dein nächstes Level wartet.</h2>
        <p className="mt-2 text-sm text-muted">
          Level 1 bis {PREMIUM_LEVEL - 1} sind kostenlos. Ab Level {PREMIUM_LEVEL} schaltest du mit Premium erweiterte Funktionen frei.
          Deine XP und bisherigen Fortschritte bleiben erhalten.
        </p>
      </div>
      {status?.is_premium ? (
        <p className="rounded-lg border border-accent/30 bg-accent/10 p-3 text-accent">
          {status.premium_until
            ? `Premium aktiv bis ${new Date(status.premium_until).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" })}`
            : "Premium aktiv"}
        </p>
      ) : (
        <>
          {ready === true && <>
            <ul className="grid gap-2 text-sm sm:grid-cols-3">
              {PREMIUM_PLANS.map(plan => (
                <li key={plan.months} className="rounded-lg border border-accent/25 p-3">
                  {plan.label}<strong className="block whitespace-nowrap text-accent">{formatPremiumPrice(plan.amountCents)}</strong>
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted">
              Einmalig bar beim BodyQuest-Team bezahlen. Nach bestätigter Zahlung bekommst du einen persönlichen Einmalcode.
              Keine automatische Verlängerung und keine Abbuchung.
            </p>
            {contactEmail && <a className="btn-ghost inline-block" href={`mailto:${contactEmail}?subject=BodyQuest%20Premium%20freischalten`}>Premium anfragen</a>}
          </>}
          {ready === false && <p className="text-sm text-muted">Neue Pakete sind hier noch nicht buchbar. Einen vorhandenen Code kannst du weiterhin einlösen.</p>}
        </>
      )}
      <form className="space-y-2" onSubmit={event => { event.preventDefault(); void redeem(); }}>
        <label className="block text-sm font-semibold">Persönlichen Freischaltcode eingeben
          <input value={code} onChange={e => setCode(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={96} className="field mt-1" placeholder="BQ…" />
        </label>
        <button type="submit" disabled={busy || !code.trim()} className="btn-primary w-full">
          {busy ? "Wird geprüft …" : status?.is_premium ? "Laufzeit mit Code verlängern" : "Premium freischalten"}
        </button>
      </form>
      {message && <p role="status" className="text-sm">{message}</p>}
    </section>
  );
}
