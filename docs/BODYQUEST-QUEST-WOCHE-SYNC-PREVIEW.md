# BodyQuest: Quest-Woche Geräteabgleich (Entwurf, nicht live)

Der Wochenplan bleibt standardmäßig in diesem Browser, auch bei fehlender Verbindung oder wenn das optionale Backend fehlt. Der Entwurf bietet nur einen manuellen Abgleich: Zustimmung gilt für die laufende Seite und löst selbst noch keine Online-Anfrage aus. Erst danach kann man den Online-Plan prüfen, ihn ausdrücklich auf diesem Gerät übernehmen, den gespeicherten Browserplan ausdrücklich online speichern/ersetzen oder die Online-Kopie separat löschen. Ein Schließen oder Abwählen löscht eine bereits gespeicherte Kopie nicht. Änderungen im Editor und die Tagesform werden nie im Hintergrund gesendet.

Synchronisiert werden genau sieben Sport-/Ruhetag-Kategorien (Mo–So) und optionale Uhrzeiten. „Andere Sportart“ wird nur als Kategorie übertragen. Freie Sportnamen, Tagesform, Ziele, Profilinformationen und Einschränkungen sind kein Teil des Payloads. Beim Übernehmen bleiben Tagesfokus und ein lokaler Sportname bei einem identischen Slot erhalten. Abweichende lokale Einträge werden erst bei ausdrücklichem Klick auf „Übernehmen“ ersetzt. Offizielle Missionen, Nachweise, XP, Rangliste und bestehende Konten sind unberührt.

## Datenbankgrenze

Das [SQL](sql-preview/20261204172000_bodyquest_week_schedule_sync_preview.sql) liegt außerhalb des automatischen Migrationspfads und wird nicht automatisch angewendet.

`bq_private_week_schedule_v1` ist eine additive, getrennte Tabelle; RLS erlaubt Lesen, Erstellen, Ändern und Löschen ausschließlich dem authentifizierten Kontoinhaber. `anon` hat keine Rechte. Pro Konto gibt es genau eine Zeile; beim Löschen des Kontos wird sie entfernt. Zu übertragende Daten werden serverseitig strikt geprüft (sieben Objekte, exakt `kind` und `time`, bekannte Kategorien, Uhrzeiten nur für Sport). Es gibt kein öffentliches Lese- oder Freigabeverfahren. Nach dem Prüfen verlangen Änderungen und Löschung zusätzlich die bekannte Revision, damit ein alter Stand nicht still eine neuere Kopie überschreibt. Bei unklarer Antwort fordert die Oberfläche erneutes Prüfen, ohne den Browserplan zu ändern.

## Vorschau und Freigabe

- Der Quests-Bereich zeigt die Online-Funktion nur, wenn beim Build sowohl `NEXT_PUBLIC_VERCEL_ENV=preview` als auch `NEXT_PUBLIC_BODYQUEST_QUEST_SYNC_PREVIEW=1` gesetzt sind. Ohne einen der Werte, sowie in Production, bleibt der lokale Plan unverändert. **Nicht auf das Produktionsprojekt anwenden.**
- Vor einer späteren Freigabe nur ein isoliertes Testprojekt anbinden und dort Migration, PostgREST-Antworten, Abgleich mit zwei separaten Testkonten, Netzwerkfehler, widersprechende Revisionen und Löschen einmal real testen. Nicht den produktiven Supabase-Schlüssel für eine Vorschau nutzen. Diese Änderung wurde weder auf ein echtes Supabase-Projekt angewendet noch veröffentlicht.
- Zur Rücknahme die Flag entfernen und die Vorschau neu bauen. Lokale Daten bleiben dabei erhalten. Im Testprojekt vorhandene Online-Kopien sind getrennt zu behandeln, nicht nebenbei löschen.

## Reproduzierbare lokale Tests

- `node --test tests/quest-week-sync.test.mjs`: Gate, Projektion ohne freie/gesundheitsspezifische Daten und expliziter Import.
- `node scripts/test-week-schedule-sync-rls.mjs`: mit lokal installiertem `@electric-sql/pglite`, synthetische PostgreSQL-Rollen/Daten.
- `node scripts/test-week-schedule-sync-browser.mjs`: mit Playwright/Chromium. Next.js lokal auf Port 3016 aus einem Vorschau-Build mit beiden Flags und `NEXT_PUBLIC_SUPABASE_URL=https://bq-fixture.invalid` / `NEXT_PUBLIC_SUPABASE_ANON_KEY=fixture-key` starten. Fixture simuliert Fehler, Import, Ersetzen und Löschen. Keine realen Requests/Anmeldungen.
- Gegenprobe: dieselbe Fixture mit `NEXT_PUBLIC_VERCEL_ENV=production` und weiterhin aktivem Test-Flag neu bauen. Mit `WEEK_SYNC_EXPECT_HIDDEN=1` muss der lokale Wochenplan bedienbar bleiben, ohne sichtbaren Sync oder dessen Netzwerkrequests.
