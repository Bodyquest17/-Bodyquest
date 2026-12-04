# BodyQuest-Mitteilungen

Die Dashboard-Glocke öffnet eine kompakte Ansicht des aktuellen Status der letzten 60 Missionen. Sie nutzt den vorhandenen Mitglieder-Lesezugriff auf eigene Quests. In Prüfung, angenommen, abgelehnt und abgeschlossen sind getrennt. Missionen verlinken auf heutige Aufgaben oder den Verlauf; die Trink-Erinnerung auf die vorhandenen Einstellungen.

Nur der Gelesen-Status wird lokal pro Konto gespeichert. Neue Status erscheinen nach erneutem Laden; keine Historie übersprungener Statuswechsel, kein Push, keine E-Mail, keine Änderung an Missionen, XP, Datenbank oder Kalender.

Lokalprüfung: `node --test tests/quest-inbox.test.mjs`, dann die App mit `NEXT_PUBLIC_SUPABASE_URL=https://bq-fixture.invalid NEXT_PUBLIC_SUPABASE_ANON_KEY=fixture-key` bauen und auf Port 3014 starten. `node scripts/test-quest-inbox-browser.mjs` prüft den Einstieg über das Dashboard, Browser-Markierungen, Kontentrennung und dass keine Mitteilungen versendet werden. Playwright und Chromium werden lokal benötigt.
