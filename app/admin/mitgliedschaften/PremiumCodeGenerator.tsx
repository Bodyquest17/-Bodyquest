"use client";

import { useEffect, useRef, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import { CheckCircle2, Copy, KeyRound, Search, ShieldCheck } from "lucide-react";

import { premiumCashReady } from "@/lib/premiumAccess";
import { formatPremiumPrice, PREMIUM_LEVEL, PREMIUM_PLANS, type PremiumMonths } from "@/lib/premiumPlans";

type Member = { user_id: string; username: string | null; member_level: number; total_xp: number };
type CreatedCode = {
  code: string;
  payment_id: string;
  code_id: string;
  amount_cents: number;
  duration_months: number;
  code_expires_at: string | null;
};

export default function PremiumCodeGenerator() {
  const [query, setQuery] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [selected, setSelected] = useState<Member | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [duration, setDuration] = useState<PremiumMonths>(3);
  const [note, setNote] = useState("");
  const [cashReceived, setCashReceived] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<CreatedCode | null>(null);
  const [copied, setCopied] = useState(false);
  const [ready, setReady] = useState<boolean | null>(null);
  const requestId = useRef<string | null>(null);
  const plan = PREMIUM_PLANS.find(p => p.months === duration)!;
  const price = formatPremiumPrice(plan.amountCents);

  useEffect(() => {
    let current = true;
    void premiumCashReady().then(result => { if (current) setReady(result); })
      .catch(() => { if (current) setReady(false); });
    return () => { current = false; };
  }, []);

  useEffect(() => {
    if (created) return;
    let active = true;
    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError("");
      try {
        const { data, error: rpcError } = await getSupabase().rpc("bq_admin_search_members", {
          p_search: query.trim(),
        });
        if (rpcError) throw new Error(rpcError.message);
        if (active) setMembers(((data ?? []) as Member[]).filter(member => member.member_level >= PREMIUM_LEVEL));
      } catch (e) {
        if (active) {
          setMembers([]);
          setSearchError(e instanceof Error ? e.message : "Mitglieder konnten nicht geladen werden.");
        }
      } finally {
        if (active) setSearching(false);
      }
    }, 300);
    return () => { active = false; clearTimeout(timer); };
  }, [query, created]);

  async function generate() {
    if (loading || created || ready !== true) return;
    setError("");
    if (!selected) { setError("Bitte zuerst ein Mitglied auswählen."); return; }
    if (selected.member_level < PREMIUM_LEVEL) { setError(`Premium kann erst ab Level ${PREMIUM_LEVEL} erstellt werden.`); return; }
    if (!cashReceived) { setError("Bitte den tatsächlichen Eingang der Barzahlung bestätigen."); return; }
    setLoading(true);
    try {
      const sb = getSupabase();
      const { data: authData, error: authError } = await sb.auth.getUser();
      if (authError || !authData.user) throw new Error("Bitte melde dich als Admin an.");
      requestId.current ??= crypto.randomUUID();
      const { data, error: rpcError } = await sb.rpc("bq_create_premium_code_v2", {
        p_user_id: selected.user_id,
        p_months: duration,
        p_expected_amount_cents: plan.amountCents,
        p_request_id: requestId.current,
        p_note: note.trim() || null,
      });
      if (rpcError) {
        if (rpcError.code === "23505") throw new Error("Dieser Vorgang wurde bereits erfasst. Bitte prüfe die Zahlungsreferenz, bevor du einen neuen Vorgang startest.");
        throw new Error("Code konnte nicht erstellt werden. Erneut versuchen oder die Zahlungsreferenz prüfen.");
      }
      const result = (Array.isArray(data) ? data[0] : data) as CreatedCode | undefined;
      if (!result?.code) throw new Error("Kein Code zurückgegeben. Bitte zuerst die Zahlungshistorie prüfen, bevor du erneut klickst.");
      if (result.amount_cents !== plan.amountCents || result.duration_months !== duration) {
        throw new Error("Der erfasste Tarif stimmt nicht überein. Code nicht weitergeben und die Zahlung prüfen.");
      }
      setCreated(result);
      setCashReceived(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Code konnte nicht erstellt werden.");
    } finally {
      setLoading(false);
    }
  }

  async function copyCode() {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.code);
      setCopied(true);
    } catch {
      setError("Kopieren nicht möglich. Bitte den Code manuell markieren.");
    }
  }

  function reset() {
    setCreated(null);
    setSelected(null);
    setQuery("");
    setDuration(3);
    requestId.current = null;
    setNote("");
    setCashReceived(false);
    setCopied(false);
    setError("");
  }

  return (
    <section className="mx-auto mt-6 max-w-2xl space-y-5 rounded-2xl border border-accent/20 bg-surface p-5 text-white shadow-sm">
      <div className="flex items-center gap-3">
        <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        <div>
          <h2 className="text-xl font-bold">Premiumcode erstellen</h2>
          <p className="text-sm text-muted">Mitglied suchen · Zahlung bestätigen · Code ausgeben</p>
        </div>
      </div>

      {created ? (
        <div className="space-y-4" role="status">
          <div className="flex items-center gap-2 font-semibold text-green-600 dark:text-green-400">
            <CheckCircle2 className="h-5 w-5" /> Code erstellt und Barzahlung dokumentiert
          </div>
          <p className="text-sm">Für: <strong>{selected?.username || "Mitglied"}</strong> · ID {selected?.user_id}</p>
          <p className="text-sm">Diesen Code sicher an das ausgewählte Mitglied übergeben. Er wird nur einmal angezeigt.</p>
          <div className="break-all rounded-lg border border-accent/30 bg-bg p-3 font-mono text-sm text-accent" aria-label="Premiumcode">{created.code}</div>
          <button type="button" onClick={copyCode} className="btn-primary flex w-full items-center justify-center gap-2">
            <Copy className="h-4 w-4" /> {copied ? "Kopiert" : "Code kopieren"}
          </button>
          <p className="text-sm text-muted">Gezahlt: {formatPremiumPrice(created.amount_cents)}. Laufzeit: {created.duration_months} Kalendermonate ab Einlösung oder im Anschluss an die laufende Mitgliedschaft. {created.code_expires_at ? `Code gültig bis: ${new Date(created.code_expires_at).toLocaleString("de-DE")}.` : "Kein Code-Ablaufdatum angegeben."}</p>
          <p className="text-xs text-muted">Zahlungsreferenz: {created.payment_id}</p>
          {error && <p role="alert" className="text-sm text-red-200">{error}</p>}
          <button type="button" onClick={reset} className="w-full rounded-lg border border-accent/30 px-4 py-3 font-semibold hover:border-accent">Neuen Vorgang beginnen</button>
        </div>
      ) : (
        <div className="space-y-5">
          {ready !== true && <p role="status" className="rounded-lg border border-accent/20 p-3 text-sm text-muted">
            {ready === null ? "Tarife werden geprüft …" : "Neue Premiumtarife sind auf dem Server nicht freigegeben. Keine Zahlung für diese Pakete erfassen."}
          </p>}
          <div className="space-y-2">
            <label htmlFor="bq-member-search" className="block text-sm font-semibold">Mitglied ab Level {PREMIUM_LEVEL} nach Namen suchen</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted" aria-hidden="true" />
              <input id="bq-member-search" value={query} disabled={loading} onChange={(e) => { setQuery(e.target.value); setSelected(null); setCashReceived(false); requestId.current = null; }} placeholder="z. B. Mimoun" autoComplete="off" className="w-full rounded-lg border border-accent/30 bg-bg py-3 pl-10 pr-3 text-sm" />
            </div>
            {searching && <p className="text-xs text-muted">Mitglieder werden geladen …</p>}
            {searchError && <p role="alert" className="text-sm text-red-600">Mitgliedersuche: {searchError}</p>}
            {!searching && !searchError && members.length === 0 && <p className="text-xs text-muted">Keine Mitglieder ab Level {PREMIUM_LEVEL} gefunden.</p>}
            <div className="max-h-60 space-y-2 overflow-y-auto" role="group" aria-label="Suchergebnisse">
              {members.map((member) => (
                <button key={member.user_id} type="button" disabled={loading} onClick={() => { if (member.user_id !== selected?.user_id) requestId.current = null; setSelected(member); setCashReceived(false); }} aria-pressed={selected?.user_id === member.user_id}
                  className={`w-full rounded-lg border p-3 text-left text-sm transition-colors ${selected?.user_id === member.user_id ? "border-accent/70 bg-accent/10" : "border-accent/20 hover:border-accent/60"}`}>
                  <span className="flex items-center justify-between gap-2"><strong>{member.username || "Ohne Benutzername"}</strong>{selected?.user_id === member.user_id && <CheckCircle2 className="h-5 w-5 text-green-600" aria-label="Ausgewählt" />}</span>
                  <span className="mt-1 block text-xs text-muted">Level {member.member_level} · {member.total_xp} XP · ID {member.user_id.slice(0, 8)}…</span>
                </button>
              ))}
            </div>
            {selected && <p className="rounded-lg border border-accent/30 bg-accent/10 p-3 text-sm text-accent">Ausgewählt: <strong>{selected.username || "Mitglied"}</strong> · {selected.user_id}</p>}
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Laufzeit auswählen</legend>
            {PREMIUM_PLANS.map((p) => (
              <label key={p.months} className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-accent/20 p-3 hover:border-accent/60">
                <span className="flex items-center gap-2"><input type="radio" name="duration" className="accent-accent" checked={duration === p.months} disabled={loading} onChange={() => { setDuration(p.months); setCashReceived(false); requestId.current = null; }} /> <span className="text-sm">{p.label}</span></span>
                <strong className="whitespace-nowrap text-sm">{formatPremiumPrice(p.amountCents)}</strong>
              </label>
            ))}
          </fieldset>
          <div className="space-y-1">
            <label htmlFor="bq-note" className="block text-sm font-semibold">Interne Notiz (optional)</label>
            <textarea id="bq-note" value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="z. B. Belegnummer" className="w-full rounded-lg border border-accent/30 bg-bg p-3 text-sm" />
          </div>
          <div className="rounded-xl bg-accent/10 p-4">
            <p className="text-sm text-muted">Zu dokumentierende Barzahlung</p>
            <p className="text-2xl font-bold">{price}</p>
          </div>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={cashReceived} disabled={loading} onChange={(e) => setCashReceived(e.target.checked)} className="mt-1 accent-accent" />
            <span>Ich bestätige, dass ich <strong>{price} tatsächlich in bar erhalten</strong> habe und die Zahlung jetzt dokumentieren möchte.</span>
          </label>
          {selected && selected.member_level < PREMIUM_LEVEL && <p className="text-sm text-accent">Dieses Mitglied hat Level {PREMIUM_LEVEL} noch nicht erreicht.</p>}
          {error && <p role="alert" className="rounded-lg bg-red-950/70 p-3 text-sm text-red-200">{error}</p>}
          <button type="button" disabled={loading || !cashReceived || !selected || selected.member_level < PREMIUM_LEVEL || ready !== true} onClick={generate} className="btn-primary flex w-full items-center justify-center gap-2">
            <KeyRound className="h-4 w-4" /> {loading ? "Wird erstellt …" : "Barzahlung erfassen & Code generieren"}
          </button>
          <p className="text-xs text-muted">Der Code gilt nur für das ausgewählte Mitglied und kann einmalig eingelöst werden. Keine Testcodes ohne dokumentierten Zahlungseingang erstellen.</p>
        </div>
      )}
    </section>
  );
}
