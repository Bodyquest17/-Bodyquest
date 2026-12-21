"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HomeIntroLoader } from "@/components/HomeIntroLoader";
import { Logo } from "@/components/Logo";
import introStyles from "@/components/home-intro.module.css";
import design from "@/components/master-design.module.css";
import { BODYQUEST_MISSION, BODYQUEST_MOTTO } from "@/lib/bodyquest-brand";
import { beginDashboardHandoff } from "@/lib/dashboard-boot";
import { startHomeBoot } from "@/lib/home-boot";
import { HOME_COPY, HOME_LANGUAGE_KEY, HOME_LANGUAGE_OPTIONS, homeDirection, isHomeLanguage, selectHomeLanguage, type HomeLanguage } from "@/lib/home-locale";
import { getSupabase } from "@/lib/supabase";

export function BodyQuestHome() {
  const router = useRouter();
  const [checking, setChecking] = useState(false);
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

  useEffect(() => {
    let active = true;
    let revealed = false;
    const stop = startHomeBoot(async () => {
      const { data, error } = await getSupabase().auth.getSession();
      const signedIn = !error && Boolean(data.session);
      // Public visitors get the real landing page immediately. Show the
      // transition only for an existing session without changing auth.
      if (active && signedIn && !revealed) setChecking(true);
      return signedIn;
    }, {
      onProgress: setProgress,
      onReveal: () => { revealed = true; setChecking(false); },
      onDashboard: () => { beginDashboardHandoff(); router.replace("/dashboard"); },
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    return () => { active = false; stop(); };
  }, [router]);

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
    <main lang={language} dir={homeDirection(language)} className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 sm:px-8">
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
      <div className={`flex flex-1 flex-col justify-center py-8 sm:py-12 ${introStyles.reveal}`}>
        <section className={`${design.homeHero} px-4 py-10 text-center sm:px-10 sm:py-14 lg:py-20`} aria-labelledby="bodyquest-home-title">
          <div><bdi dir="ltr"><Logo size="lg" /></bdi></div>
          <div className="mx-auto mt-8 max-w-3xl">
            <h1 id="bodyquest-home-title" lang="en" dir="ltr" className={`${design.homeTitle} font-display font-extrabold text-accent`}>
              {BODYQUEST_MISSION}
            </h1>
            <p className="mx-auto mt-5 max-w-lg text-lg font-semibold leading-snug text-paper sm:text-xl">{copy.headline}</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted sm:text-base">{copy.summary}</p>
          </div>
          <div className="mx-auto mt-8 grid max-w-sm gap-3 sm:grid-cols-2">
            <Link href="/registrieren" className="btn-primary">{copy.start}</Link>
            <Link href="/login" className="btn-ghost">{copy.signIn}</Link>
          </div>
          <p lang="en" dir="ltr" className={`${design.eyebrow} mt-4 text-accent`}>{BODYQUEST_MOTTO}</p>
        </section>
      </div>
    </main>
  );
}
