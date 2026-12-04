"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HomeIntroLoader } from "@/components/HomeIntroLoader";
import { Logo } from "@/components/Logo";
import introStyles from "@/components/home-intro.module.css";
import { startHomeBoot } from "@/lib/home-boot";
import { HOME_COPY, HOME_LANGUAGE_KEY, HOME_LANGUAGE_OPTIONS, homeDirection, isHomeLanguage, selectHomeLanguage, type HomeLanguage } from "@/lib/home-locale";
import { getSupabase } from "@/lib/supabase";

export default function Home() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [progress, setProgress] = useState(0);
  // Keep the first render (including hydration) consistent with the document.
  const [language, setLanguage] = useState<HomeLanguage>("de");

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(HOME_LANGUAGE_KEY);
    } catch {
      // The language selector still works when storage is disabled.
    }
    setLanguage(selectHomeLanguage(stored, navigator.languages.length ? navigator.languages : [navigator.language]));
  }, []);

  useEffect(() => startHomeBoot(async () => {
    const { data, error } = await getSupabase().auth.getSession();
    return !error && Boolean(data.session);
  }, {
    onProgress: setProgress,
    onReveal: () => setChecking(false),
    onDashboard: () => router.replace("/dashboard"),
  }, window.matchMedia("(prefers-reduced-motion: reduce)").matches), [router]);

  function changeLanguage(value: string) {
    if (!isHomeLanguage(value)) return;
    setLanguage(value);
    try {
      window.localStorage.setItem(HOME_LANGUAGE_KEY, value);
    } catch {
      // The selection remains active in this tab.
    }
  }

  if (checking) return <HomeIntroLoader language={language} progress={progress} />;

  const copy = HOME_COPY[language];
  return (
    <main lang={language} dir={homeDirection(language)} className="mx-auto flex min-h-dvh max-w-lg flex-col px-6">
      <div className="flex items-center justify-end gap-3 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <label htmlFor="bodyquest-home-language" className="text-sm font-medium text-accent">{copy.language}</label>
        <select
          id="bodyquest-home-language"
          value={language}
          onChange={(event) => changeLanguage(event.currentTarget.value)}
          className="field w-auto border-accent/30 bg-surface text-accent"
        >
          {HOME_LANGUAGE_OPTIONS.map(([code, name]) => (
            <option key={code} value={code} lang={code} dir={homeDirection(code)}>{name}</option>
          ))}
        </select>
      </div>
      <div className={`flex flex-1 flex-col justify-center gap-6 py-10 text-center ${introStyles.reveal}`}>
        <div><bdi dir="ltr"><Logo size="lg" /></bdi></div>
        <h1 className="font-display text-3xl font-bold leading-tight text-accent">{copy.headline}</h1>
        <p className="text-muted">{copy.summary}</p>
        <div className="grid gap-3">
          <Link href="/registrieren" className="btn-primary">{copy.start}</Link>
          <Link href="/login" className="btn-ghost">{copy.signIn}</Link>
        </div>
      </div>
    </main>
  );
}
