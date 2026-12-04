"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { Logo } from "@/components/Logo";
import { getSupabase } from "@/lib/supabase";
import { BodyQuestLanguageSelector } from "@/components/BodyQuestLanguageSelector";
import { ACCOUNT_COPY } from "@/lib/account-copy";
import { HOME_COPY } from "@/lib/home-locale";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";

export default function ConfirmedPage() {
  const { language, direction } = useBodyQuestLocale();
  const copy = ACCOUNT_COPY[language];
  const [state, setState] = useState<"checking" | "ok" | "error">("checking");
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const query = new URLSearchParams(window.location.search);
    if (hash.get("error") || query.get("error")) { setState("error"); return; }
    Promise.resolve().then(() => getSupabase().auth.getSession())
      .then(({ data }) => { setSignedIn(!!data.session); setState("ok"); })
      .catch(() => setState("ok"));
  }, []);

  return (
    <main lang={language} dir={direction} className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-5 px-6 text-center">
      <BodyQuestLanguageSelector className="w-full" />
      <Logo size="lg" />
      {state === "checking" && <p role="status" className="text-muted">{copy.checking}</p>}

      {state === "ok" && (
        <>
          <CheckCircle2 className="h-16 w-16 text-accent" aria-hidden />
          <h1 className="font-display text-4xl font-bold leading-tight">{copy.confirmed}</h1>
          <p className="text-muted">{copy.welcome}</p>
          <p className="text-sm font-semibold tracking-wide text-accent">{HOME_COPY[language].headline}</p>
          <Link href={signedIn ? "/dashboard" : "/login"} className="btn-primary w-full">
            {signedIn ? copy.start : HOME_COPY[language].signIn}
          </Link>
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
