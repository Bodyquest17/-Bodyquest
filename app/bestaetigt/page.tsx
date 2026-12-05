"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { Logo } from "@/components/Logo";
import { getSupabase } from "@/lib/supabase";
import { readRegistrationCallback, resolveRegistrationConfirmation } from "@/lib/registrationConfirmation.mjs";
import { BodyQuestLanguageSelector } from "@/components/BodyQuestLanguageSelector";
import { ACCOUNT_COPY } from "@/lib/account-copy";
import { HOME_COPY } from "@/lib/home-locale";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";

export default function ConfirmedPage() {
  const { language, direction } = useBodyQuestLocale();
  const copy = ACCOUNT_COPY[language];
  const [state, setState] = useState<"checking" | "none" | "ok" | "error">("checking");
  const callbackResult = useRef<Promise<"none" | "ok" | "error"> | null>(null);

  useEffect(() => {
    let active = true;
    if (!callbackResult.current) {
      // Read callback parameters before the SDK initializes and clears them.
      const callback = readRegistrationCallback(window.location.search, window.location.hash);
      callbackResult.current = Promise.resolve().then(async () => {
        if (callback.kind === "none" || callback.kind === "error") return callback.kind;
        const state = await resolveRegistrationConfirmation(callback, getSupabase().auth);
        if (callback.kind === "code" && state === "ok") {
          const url = new URL(window.location.href);
          url.searchParams.delete("code");
          url.searchParams.delete("sb_flow_id");
          window.history.replaceState(window.history.state, "", url);
        }
        return state;
      }).catch(() => "error");
    }
    void callbackResult.current.then(result => { if (active) setState(result); });
    return () => { active = false; };
  }, []);

  return (
    <main lang={language} dir={direction} className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-5 px-6 text-center">
      <BodyQuestLanguageSelector className="w-full" />
      <Logo size="lg" />
      {state === "checking" && <p role="status" className="text-muted">{copy.checking}</p>}

      {state === "none" && (
        <>
          <h1 className="font-display text-3xl font-bold leading-tight">{copy.notVerified}</h1>
          <p className="text-muted">{copy.checkInbox}</p>
          <Link href="/login" className="btn-primary w-full">{copy.backToSignIn}</Link>
        </>
      )}

      {state === "ok" && (
        <>
          <CheckCircle2 className="h-16 w-16 text-accent" aria-hidden />
          <h1 className="font-display text-4xl font-bold leading-tight">{copy.confirmed}</h1>
          <p className="text-muted">{copy.welcome}</p>
          <p className="text-sm font-semibold tracking-wide text-accent">{HOME_COPY[language].headline}</p>
          <Link href="/dashboard" className="btn-primary w-full">{copy.start}</Link>
        </>
      )}

      {state === "error" && (
        <>
          <TriangleAlert className="h-16 w-16 text-accent" aria-hidden />
          <h1 className="font-display text-3xl font-bold leading-tight">{copy.linkExpired}</h1>
          <p className="text-muted">{copy.linkHelp}</p>
          <Link href="/login" className="btn-primary w-full">{copy.backToSignIn}</Link>
        </>
      )}
    </main>
  );
}
