# Freiwillige 28-Tage-Quest

Unter „Quests“ kann ein Mitglied eine vierwöchige Routine starten. Bewegung, Vorbereitung und Erholung sind gleichwertige Check-ins. Die Teilnahme ist optional und beeinflusst weder XP noch Nachweise, Streaks oder bestehende Quests. Fortschritt und Löschen sind auf dieses Browserprofil und die jeweilige Konto-ID beschränkt. Keine Synchronisierung, keine neuen Server-Schreibzugriffe.

Die Wochenquest und die 28-Tage-Quest haben unterschiedliche React-Identitäten; der Browsertest deckt beide Check-ins nebeneinander, Neuladen und Kontowechsel ab. Ein Rollback erfordert keine Datenbankänderung: Patch zurücknehmen; die lokal gespeicherten Werte sind separat versioniert und werden nicht von anderen Quests verwendet.

## Sprache und Bedienung
Die Karte folgt der gewählten BodyQuest-Sprache (zehn Sprachen). Für Arabisch sind Karte, Kalenderreihenfolge und Zahlen rechts-nach-links angepasst. Wechsel und erneutes Laden behalten die bisherigen Check-ins; weder das Datenformat noch der Speicherschlüssel ändern sich. Bestehende Tages-/Wochenquests sind davon nicht betroffen und nicht Teil dieser Übersetzung.

Zusätzlicher Browserregressionstest: `scripts/test-quest28-locale-browser.mjs` (320 Pixel, zehn Sprachwechsel, arabische Bedienung, unveränderter Fortschritt, keine Backend-Schreibzugriffe).

Die App-Sprache lässt sich auch unter Profil → Übersicht ändern. Die bestehende Auswahl bleibt in diesem Browser gespeichert; sie ändert keine Quest-Einträge oder Kontodaten.
