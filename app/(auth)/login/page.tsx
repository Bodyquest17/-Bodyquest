"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/Logo";
import { BodyQuestLanguageSelector } from "@/components/BodyQuestLanguageSelector";
import { ACCOUNT_COPY, authProblem, type AuthMessage } from "@/lib/account-copy";
import { accountLoginDestination } from "@/lib/arenaExerciseLink";
import { HOME_COPY } from "@/lib/home-locale";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";

export default function LoginPage() {
  const router = useRouter();
  const { language, direction } = useBodyQuestLocale();
  const copy = ACCOUNT_COPY[language];
  const signIn = HOME_COPY[language].signIn;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AuthMessage | null>(null);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setError(null);
    const emailInput = event.currentTarget.elements.namedItem("email") as HTMLInputElement;
    if (!email.trim() || emailInput.validity.typeMismatch) {
      setError("invalidEmail");
      emailInput.focus();
      return;
    }
    if (!password) {
      setError("requiredPassword");
      (event.currentTarget.elements.namedItem("password") as HTMLInputElement).focus();
      return;
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) { setError("unavailable"); return; }
    setLoading(true);

    try {
      const supabase = createClient(url, key);
      const { error: loginError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (loginError) throw loginError;
      // Select an internal route; never navigate to URL input.
      const returnTo = accountLoginDestination(new URLSearchParams(window.location.search));
      router.push(returnTo);
      router.refresh();
    } catch (problem) {
      setError(authProblem(problem, "signInError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main lang={language} dir={direction} className="mx-auto flex min-h-dvh max-w-lg flex-col px-6 pb-10 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <BodyQuestLanguageSelector />
      <div className="flex flex-1 flex-col justify-center py-10">
        <div className="text-center"><Link href="/" aria-label={copy.home}><Logo size="lg" /></Link></div>
        <h1 className="mt-8 text-center font-display text-4xl font-bold text-accent">{signIn}</h1>
        <p className="mt-2 text-center text-muted">{copy.tagline}</p>
        <form onSubmit={handleLogin} noValidate aria-busy={loading} className="mt-8 grid gap-4">
          <label className="grid gap-1 text-sm text-muted">
            {copy.email}
            <input name="email" type="email" required autoComplete="email" value={email} dir="ltr"
              onChange={(event) => setEmail(event.currentTarget.value)} className="field" />
          </label>
          <label className="grid gap-1 text-sm text-muted">
            {copy.password}
            <input name="password" type="password" required autoComplete="current-password" value={password}
              onChange={(event) => setPassword(event.currentTarget.value)} className="field" />
          </label>
          {error && <p role="alert" className="text-sm text-red-400">{copy[error]}</p>}
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? copy.signInBusy : signIn}
          </button>
        </form>
        <p className="mt-8 text-center text-sm text-muted">
          {copy.noAccount}{" "}<Link href="/registrieren" className="text-accent underline">{copy.register}</Link>
        </p>
      </div>
    </main>
  );
}
