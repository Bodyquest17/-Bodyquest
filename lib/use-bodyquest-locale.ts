"use client";

import { useSyncExternalStore } from "react";
import { HOME_LANGUAGE_KEY, homeDirection, isHomeLanguage, selectHomeLanguage, type HomeLanguage } from "./home-locale";

const CHANGE_EVENT = "bodyquest:locale";
let sessionChoice: HomeLanguage | null = null;

function browserLanguage(): HomeLanguage {
  let saved: string | null = null;
  try { saved = window.localStorage.getItem(HOME_LANGUAGE_KEY); } catch { /* Use the session choice. */ }
  const preferred = window.navigator.languages?.length ? window.navigator.languages : [window.navigator.language || ""];
  return selectHomeLanguage(sessionChoice ?? saved, preferred);
}

function subscribe(onChange: () => void) {
  function receiveStorage(event: StorageEvent) {
    if (event.key === HOME_LANGUAGE_KEY || event.key === null) {
      sessionChoice = null;
      onChange();
    }
  }
  window.addEventListener("storage", receiveStorage);
  window.addEventListener("languagechange", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", receiveStorage);
    window.removeEventListener("languagechange", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function setLanguage(value: string) {
  if (!isHomeLanguage(value)) return;
  sessionChoice = value;
  try {
    window.localStorage.setItem(HOME_LANGUAGE_KEY, value);
    sessionChoice = null;
  } catch { /* Keep selection in this tab when storage is disabled. */ }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const serverLanguage = (): HomeLanguage => "de";

/** Shared preference across routes, with hydration-safe fallback and RTL metadata. */
export function useBodyQuestLocale() {
  const language = useSyncExternalStore(subscribe, browserLanguage, serverLanguage);
  return { language, direction: homeDirection(language), setLanguage };
}
