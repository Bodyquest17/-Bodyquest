import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dashboardEntryLocale } from "../lib/dashboard-entry-locale.ts";

test("the dashboard entry copy contains Russian links, progress and accessible labels", () => {
  const { lang, copy } = dashboardEntryLocale("ru");
  assert.equal(lang, "ru");
  assert.equal(copy.training, "Открыть тренировки");
  assert.equal(copy.notifications, "Открыть уведомления");
  assert.equal(copy.quick, "Быстрый доступ");
  assert.equal(copy.pending, "на проверке");
  assert.equal(copy.quests, "Ежедневные задания");
});
test("German labels and fallback are unchanged", () => {
  const { lang, copy } = dashboardEntryLocale("de");
  assert.equal(lang, "de");
  assert.equal(copy.training, "Training öffnen");
  assert.equal(copy.progress, "Fortschritt & Erfolge");
  assert.equal(copy.health, "Health");
  assert.deepEqual(dashboardEntryLocale("ar"), { lang, copy });
});
test("dashboard links stay distinct and use the selected entry copy", () => {
  const page = readFileSync(new URL("../app/(member)/dashboard/page.tsx", import.meta.url), "utf8");
  for (const [route, key] of Object.entries({ "/quests": "quests", "/challenges": "challenges", "/health": "health", "/leaderboard": "ranking" })) {
    assert.ok(page.includes(`href: "${route}", titleKey: "${key}", descriptionKey: "${key}Description"`));
  }
  assert.ok(page.includes('href="/arena" lang={lang} data-bodyquest-dashboard-training'));
  assert.ok(page.includes('href="/mitteilungen" aria-label={copy.notifications}'));
  assert.ok(page.includes('lang={lang} aria-labelledby="dashboard-shortcuts"'));
});
