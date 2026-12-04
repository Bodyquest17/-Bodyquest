"use client";

import { useEffect, useRef, useState } from "react";
import {
  consumeDashboardHandoff,
  dashboardFinishingProgress,
  dashboardWaitingProgress,
  DASHBOARD_INTRO_FINISH_MS,
  DASHBOARD_INTRO_LIMIT_MS,
  DASHBOARD_INTRO_READY_MS,
  DASHBOARD_INTRO_TARGET_MS,
} from "@/lib/dashboard-boot";

export function useDashboardIntro(state: "loading" | "ready" | "exit") {
  const [shown, setShown] = useState(true);
  const [progress, setProgress] = useState(0);
  const latest = useRef(0);
  const started = useRef<number | null>(null);

  useEffect(() => {
    if (!shown) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (consumeDashboardHandoff() || reducedMotion) {
      setShown(false);
      return;
    }
    const start = Date.now();
    started.current = start;
    const timeout = setTimeout(() => setShown(false), DASHBOARD_INTRO_LIMIT_MS);
    const tick = setInterval(() => {
      latest.current = Math.max(latest.current, dashboardWaitingProgress(Date.now() - start));
      setProgress(previous => Math.max(previous, latest.current));
    }, 32);
    return () => { clearInterval(tick); clearTimeout(timeout); };
  }, [shown]);

  useEffect(() => {
    if (!shown || state !== "ready") return;
    const start = Date.now(), from = latest.current;
    const duration = Math.max(DASHBOARD_INTRO_FINISH_MS, DASHBOARD_INTRO_TARGET_MS - (start - (started.current ?? start)));
    const tick = setInterval(() => {
      setProgress(previous => Math.max(previous, dashboardFinishingProgress(from, Date.now() - start, duration)));
    }, 20);
    const completion = setTimeout(() => { clearInterval(tick); setProgress(100); }, duration);
    const reveal = setTimeout(() => setShown(false), duration + DASHBOARD_INTRO_READY_MS);
    return () => { clearInterval(tick); clearTimeout(completion); clearTimeout(reveal); };
  }, [state, shown]);

  return { shown: shown && state !== "exit", progress };
}
