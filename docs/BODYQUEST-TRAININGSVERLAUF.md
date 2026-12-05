# Übersicht zum Trainingsverlauf

Die Arena fasst die letzten gespeicherten Workouts, Übungen und Arena-XP zusammen. Der 7-Tage-Filter zählt heute und die sechs vorherigen Kalendertage in der Browser-Zeitzone, nur innerhalb der bisherigen maximal zehn geladenen Einträge. Keine Hochrechnung und keine neue XP-Berechnung. Datenbankfehler werden von einem leeren Verlauf unterschieden und können erneut geladen werden. Nach einem erfolgreichen Workout lädt die Übersicht neu.

Geändert: Arena-Seite, Verlaufskomponente, Auswertung und Tests. Gleicher Supabase-Read wie zuvor; keine neuen Tabellen, keine Migrationen. Rollback: Commit zurücknehmen.

## Wochenstreifen

„7 Tage“ zeigt pro lokalem Kalendertag die Zahl der gespeicherten Workouts in den bereits geladenen Einträgen. Der heutige Tag ist erkennbar, auch Tage ohne Eintrag sind sichtbar. Die Obergrenze von zehn geladenen Workouts bleibt sichtbar; die Anzeige berechnet weder Belastungsziele noch zusätzliche XP. Zukünftige oder ungültige Zeitstempel erscheinen nicht im Wochenstreifen. Kein zusätzlicher Endpunkt, keine Speicherung und keine Änderung an Rechten oder XP.

Die Wochenansicht fragt die sieben lokalen Kalendertage separat und nur lesend ab. Sie zählt nicht bloß die letzten zehn Workouts; oberhalb von 100 Ergebnissen wird die Begrenzung sichtbar angezeigt.
