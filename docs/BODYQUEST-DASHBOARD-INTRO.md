# BodyQuest: Ladebildschirm am direkten Dashboard-Link

Das bisherige Intro war nur auf `/` zu sehen; Nutzende mit einem direkten Link zu `/dashboard` sahen beim Profilabruf nur Text. Beide Einstiege verwenden nun einen gemeinsamen, eigenen Schwarz-Gold-Bildschirm mit BodyQuest-Logo, Motto, Leiste und Prozentanzeige. Zehn vorhandene Sprachen, arabisches RTL, kleine und niedrige Bildschirme sowie reduzierte Bewegung werden berücksichtigt.

Auf `/dashboard` läuft die Schätzung nur während der bestehenden Profilprüfung. 100 % gibt es erst nach einem erfolgreichen Profilabruf, dann endet die Animation innerhalb von rund 215 ms. Wenn die Anfrage länger dauert, wechselt die Oberfläche spätestens nach vier Sekunden zum bisherigen Ladehinweis; Fehler und Gast-Weiterleitung blockieren das Intro nicht. Die Navigation ist nicht hinter dem Intro fokussierbar. Der Übergabemarker von der Homepage liegt nur im laufenden Tab, nicht in der Datenbank oder einem Tracking-System.

Dateien: Dashboard und Homepage, `components/HomeIntroLoader.tsx`, `components/home-intro.module.css`, `components/BottomNav.tsx`, `app/globals.css`, `lib/dashboard-boot.ts`, `lib/use-dashboard-intro.ts`, `tests/dashboard-intro.test.mjs`. Keine Änderungen an Authentifizierung, Mitgliederdaten, XP, Zahlungen oder Supabase-Schema.

Testumfang: 33 Unit-Tests, vollständiger Build sowie mobiler Chromium-Test (320 px) für 0–100 %, RTL, Menü-Sichtbarkeit, reduzierte Bewegung, verzögerte Antwort, Fehler und Gast-Weiterleitung. Produktions-Rollback per Revert; vorherige Revision `0f07f2bf9c5b5aab4e8227f8b558f99db59b236a`.
