"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PremiumPriceCards } from "@/components/PremiumPriceCards";
import { getSupabase } from "@/lib/supabase";

type Status = { is_premium: boolean; premium_until: string | null };
export default function PremiumUnlock() {
  const [status, setStatus] = useState<Status | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function refresh() {
    const { data, error } = await getSupabase().rpc("bq_my_premium_status");
    if (error) { setMessage(error.message); return; }
    setStatus((Array.isArray(data) ? data[0] : data) as Status);
  }
  useEffect(() => { void refresh(); }, []);
  async function redeem() {
    if (!code.trim() || busy) return;
    setBusy(true); setMessage("");
    const { error } = await getSupabase().rpc("bq_redeem_premium_code", { p_code: code.trim() });
    if (error) setMessage("Code ungültig, abgelaufen oder nicht für dein Konto bestimmt.");
    else { setCode(""); setMessage("Premium freigeschaltet! Bitte Seite aktualisieren."); await refresh(); }
    setBusy(false);
  }
  return <section className="card space-y-4 border border-accent/30" aria-label="Premium freischalten">
    <div><p className="text-xs font-bold tracking-widest text-accent">BODYQUEST PREMIUM</p><h2 className="text-2xl font-bold">Dein nächstes Level wartet.</h2>
    <p className="mt-2 text-sm text-muted">Level 1 bis 5 sind als kostenlose Stufen vorgesehen. Premium ist für Level 6 und höher vorgesehen. Deine XP und bisherigen Fortschritte bleiben erhalten.</p></div>
    {status?.is_premium ? <p className="rounded-lg bg-lime-900/40 p-3 text-lime-200">Premium aktiv bis {status.premium_until ? new Date(status.premium_until).toLocaleDateString("de-DE") : "auf Weiteres"}</p> : <>
      <h3 className="font-semibold">Geplante Preise</h3>
      <PremiumPriceCards />
      <p className="text-sm text-muted">Einmalige Barzahlung, kein Online-Checkout und keine automatische Verlängerung. Die neuen Tarife sind noch nicht buchbar. <Link href="/premium" className="text-accent underline">Ablauf ansehen</Link></p>
      <label htmlFor="bq-premium-code" className="block text-sm font-semibold">Deinen Freischaltcode eingeben</label>
      <input id="bq-premium-code" value={code} onChange={e=>setCode(e.target.value)} autoComplete="off" placeholder="BQ-…" className="field" />
      <button type="button" disabled={busy || !code.trim()} onClick={()=>void redeem()} className="btn-primary w-full">{busy ? "Wird geprüft …" : "Premium freischalten"}</button>
    </>}
    {message && <p role="status" className="text-sm">{message}</p>}
  </section>;
}
