# Übersicht zum Trainingsverlauf

Die Arena fasst die letzten gespeicherten Workouts, Übungen und Arena-XP zusammen. Der 7-Tage-Filter zählt heute und die sechs vorherigen Kalendertage in der Browser-Zeitzone, nur innerhalb der bisherigen maximal zehn geladenen Einträge. Keine Hochrechnung und keine neue XP-Berechnung. Datenbankfehler werden von einem leeren Verlauf unterschieden und können erneut geladen werden. Nach einem erfolgreichen Workout lädt die Übersicht neu.

Geändert: Arena-Seite, Verlaufskomponente, Auswertung und Tests. Gleicher Supabase-Read wie zuvor; keine neuen Tabellen, keine Migrationen. Rollback: Commit zurücknehmen.
