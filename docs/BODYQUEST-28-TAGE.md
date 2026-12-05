# Freiwillige 28-Tage-Quest

Unter „Quests“ kann ein Mitglied eine vierwöchige Routine starten. Bewegung, Vorbereitung und Erholung sind gleichwertige Check-ins. Die Teilnahme ist optional und beeinflusst weder XP noch Nachweise, Streaks oder bestehende Quests. Fortschritt und Löschen sind auf dieses Browserprofil und die jeweilige Konto-ID beschränkt. Keine Synchronisierung, keine neuen Server-Schreibzugriffe.

Die Wochenquest und die 28-Tage-Quest haben unterschiedliche React-Identitäten; der Browsertest deckt beide Check-ins nebeneinander, Neuladen und Kontowechsel ab. Ein Rollback erfordert keine Datenbankänderung: Patch zurücknehmen; die lokal gespeicherten Werte sind separat versioniert und werden nicht von anderen Quests verwendet.
