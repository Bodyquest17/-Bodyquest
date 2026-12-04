"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import { Logo } from "@/components/Logo";
import { BodyQuestLanguageSelector } from "@/components/BodyQuestLanguageSelector";
import { ACCOUNT_COPY, authProblem, type AuthMessage } from "@/lib/account-copy";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";

export default function RegisterPage() {
  const { language, direction } = useBodyQuestLocale();
  const copy = ACCOUNT_COPY[language];
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AuthMessage | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    const form = e.currentTarget;
    const focus = (field: string) => (form.elements.namedItem(field) as HTMLInputElement).focus();

    if (!name.trim()) {
      setError("requiredName");
      focus("displayName");
      return;
    }

    const emailInput = form.elements.namedItem("email") as HTMLInputElement;
    if (!email.trim() || emailInput.validity.typeMismatch) {
      setError("invalidEmail");
      focus("email");
      return;
    }

    if (password.length < 8) {
      setError("passwordShort");
      focus("password");
      return;
    }

    if (password !== confirmPassword) {
      setError("passwordMismatch");
      focus("confirmPassword");
      return;
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      setError("unavailable");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient(url, key);

      const { error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            display_name: name.trim(),
          },
          emailRedirectTo: `${window.location.origin}/bestaetigt`,
        },
      });

      if (authError) throw authError;

      setSuccess(true);
    } catch (err) {
      setError(authProblem(err, "registerError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main lang={language} dir={direction} className="mx-auto min-h-dvh max-w-lg px-6 pb-10 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" aria-label={copy.home}><Logo /></Link>
        <BodyQuestLanguageSelector />
      </div>

      <h1 className="mt-8 font-display text-4xl font-bold">
        {copy.createAccount}
      </h1>

      {success ? (
        <div className="mt-8 grid gap-4">
          <h2 className="text-xl font-bold">
            {copy.confirmSent}
          </h2>
          <p>
            {copy.checkInbox}
          </p>
          <Link href="/login" className="btn-primary text-center">
            {copy.backToSignIn}
          </Link>
        </div>
      ) : (
        <form onSubmit={handleRegister} noValidate aria-busy={loading} className="mt-8 grid gap-4">
          <label className="grid gap-1 text-sm text-muted">
            {copy.displayName}
            <input
              className="field"
              name="displayName"
              type="text"
              autoComplete="nickname"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>

          <label className="grid gap-1 text-sm text-muted">
            {copy.email}
            <input
              className="field"
              name="email"
              type="email"
              dir="ltr"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className="grid gap-1 text-sm text-muted">
            {copy.passwordMinimum}
            <input
              className="field"
              name="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
          </label>

          <label className="grid gap-1 text-sm text-muted">
            {copy.repeatPassword}
            <input
              className="field"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </label>

          {error && (
            <p role="alert" className="text-sm text-red-500">
              {copy[error]}
            </p>
          )}

          <button
            className="btn-primary"
            type="submit"
            disabled={loading}
          >
            {loading ? copy.registerBusy : copy.register}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="text-accent underline">
          {copy.alreadyRegistered}
        </Link>
      </p>
    </main>
  );
}
