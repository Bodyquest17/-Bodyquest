"use client";

import { useId } from "react";
import { HOME_COPY, HOME_LANGUAGE_OPTIONS, homeDirection } from "@/lib/home-locale";
import { useBodyQuestLocale } from "@/lib/use-bodyquest-locale";

export function BodyQuestLanguageSelector({ className = "" }: { className?: string }) {
  const id = useId();
  const { language, direction, setLanguage } = useBodyQuestLocale();
  return (
    <div lang={language} dir={direction} className={`flex flex-wrap items-center justify-end gap-2 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-accent">{HOME_COPY[language].language}</label>
      <select
        id={id} value={language}
        onChange={(event) => setLanguage(event.currentTarget.value)}
        className="field w-auto max-w-full border-accent/30 bg-surface text-accent"
      >
        {HOME_LANGUAGE_OPTIONS.map(([code, name]) => (
          <option key={code} value={code} lang={code} dir={homeDirection(code)}>{name}</option>
        ))}
      </select>
    </div>
  );
}
