"use client";

import { useEffect, useState } from "react";
import { questDay } from "@/lib/adaptiveQuests.mjs";

export function useQuestDay() {
  const [day, setDay] = useState("");
  useEffect(() => {
    const update = () => setDay(questDay());
    update();
    window.addEventListener("focus", update);
    window.addEventListener("pageshow", update);
    document.addEventListener("visibilitychange", update);
    const timer = window.setInterval(update, 15_000);
    return () => {
      window.removeEventListener("focus", update);
      window.removeEventListener("pageshow", update);
      document.removeEventListener("visibilitychange", update);
      window.clearInterval(timer);
    };
  }, []);
  return day;
}
