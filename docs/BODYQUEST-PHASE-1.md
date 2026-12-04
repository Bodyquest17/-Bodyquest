# Phase 1: geprüfter Entwicklungsstand

Stand: 4. Dezember 2026. Dieser Entwicklungsstand ist ein GitHub-Entwurf, kein Produktionsrelease.

## Umsetzung und Dateien

| Bereich | Geändert |
| --- | --- |
| Marke und Einstieg | `app/page.tsx`, `app/layout.tsx`, `lib/bodyquest-brand.ts`, `components/master-design.module.css`: beide Markenslogans, Schwarz-Gold und überarbeitete mobile Startseite. Startanimation und bestehende App-Icons bleiben erhalten. |
| Dashboard | `app/(member)/dashboard/page.tsx`: responsiver Überblick für XP, Streak und Tagesfortschritt, Schnellzugriff zu Quests, Challenges, Health und Rangliste. Bestehende Datenabrufe und Nachweisaktionen bleiben erhalten. |
| Zehn Sprachen | `app/(auth)/login/page.tsx`, `app/(auth)/registrieren/page.tsx`, `app/bestaetigt/page.tsx`, `components/BottomNav.tsx`, `components/BodyQuestLanguageSelector.tsx`, `lib/account-copy.ts`, `lib/use-bodyquest-locale.ts`: übersetzte Kontoabläufe, Fehlertexte und Navigation mit gleicher Sprachpräferenz wie die Startseite; Arabisch mit RTL. **Nicht** alle Unterseiten sind schon übersetzt. |
| Premium | `lib/premiumPlans.ts`, `lib/premiumAccess.ts`, `app/admin/mitgliedschaften/PremiumCodeGenerator.tsx`, `supabase/migrations/20261204120000_bodyquest_premium_cash_v2.sql`, `docs/PREMIUM-BARZAHLUNG.md`: Level 1 bis 5 kostenlos, ab Level 6 die bestätigten drei Tarife und Barzahlungs-Code. UI und Server prüfen das gleiche Mindestlevel. Bestehende Freigaben werden nicht ersetzt. |
| Qualität und Release | `package.json`, `scripts/bodyquest-release-preflight.sql`, `tests/account-locales.test.mjs`, `tests/premium-cash-sql.test.cjs`, `docs/LOCALES.md`, `docs/BODYQUEST-MASTER.md`: ausführbare Tests, technischer Ausgangsstand, Release-Gate und lesende Prüfung von Schema, XP-Spaltenberechtigungen und privaten Buckets. |

## Datenbank, Zahlungen und Veröffentlichung

- Kein BodyQuest- oder Notdienst360-Produktionsschema bearbeitet; keine Nutzerdaten gelesen oder geändert. Keine Zahlung, E-Mail, Push-Nachricht oder KI-Nutzung ausgelöst.
- Die Premium-Migration wurde lediglich im Entwurf korrigiert und lokal simuliert. Sie erhält die Identität des vorhandenen Arena-Zugangspunkts, lässt Level 5 abschließen, weist aber keine bezahlte Mitgliedschaft zu. Für Level 6 wird weiterhin eine aktive oder vorhandene benutzerbezogene Freigabe benötigt.
- Produktionsziel laut Betreiber: Vercel `fitness-quest/bodyquest`. Vor dem Merge prüfen, welche Git-Integrationen `main` abonnieren; einen anderen Produktionsstand nicht ungeprüft verändern. Die produktive Vercel-Deployment-ID und Root-Domain sind noch nicht verifiziert. Die BodyQuest-Supabase-Organisation wurde benannt, das Projekt und die Rollen müssen noch im Dashboard verifiziert werden.

## Getestet und offen

- Lokaler Produktionsbuild, 22 Logik-/Übersetzungstests, SQL-Fixtures für Premium-Freischaltung, Challenges, Rechte und Nachweisarten. Die lesende Datenbank-Vorprüfung wurde gegen ein Testschema ausgeführt und erkennt direkt schreibbare Levelspalten.
- Auth- und Premium-Tests verwenden ausschließlich simulierte Dienste bzw. lokale Testtabellen. Ein grün gebautes Vercel-Preview ersetzt keine Prüfung des tatsächlichen Speichers, der RPCs oder der Produktionsfreigabe.
- Als Nächstes: genaues Supabase-Projekt verifizieren, den aktiven Vercel-Stand sichern und echten getrennten Preview-Test durchführen. Parallel können weitere Seiten auf das bestehende Übersetzungssystem umgestellt werden. Danach Phase 2 mit wiederholsicheren XP-Ereignissen und Rangdarstellung beginnen; vorhandene XP niemals neu vergeben oder überschreiben.

Aufgeräumt: Die nicht geroutete Health-Kopie `page.tsx`, der ungenutzte zweite Supabase-Client `lib/Superbase.ts` und zwei nicht eingebundene UI-Bausteine `components/PhaseNotice.tsx` und `components/TrainingArena.tsx` wurden aus dem Entwurf entfernt. Die aktiven Seiten `/health` und `/arena`, der gemeinsame Client, alle Routen, Git-Historie und Daten bleiben erhalten.
