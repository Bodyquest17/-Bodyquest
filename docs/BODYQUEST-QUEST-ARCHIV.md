# Quest-Verlauf: ältere Missionen nachladen (Entwurf)
Lädt in 60er-Schritten und übernimmt ältere Tage in den Kalender. Die Sortierung nach Datum und ID verhindert Lücken an Tagesgrenzen. Bestehende Daten bleiben sichtbar, wenn eine weitere Seite nicht geladen werden kann.

Vor Freigabe: Nur im BodyQuest-Projekt read-only prüfen, dass `daily_missions.user_id` der Eigentümer ist, `id` eine UUID und `mission_date` ein Datum. Mit zwei isolierten synthetischen Testkonten und einer anonymen Session prüfen, dass RLS Fremddaten in allen Abfragen blockiert. Wird keine dieser Eigenschaften bestätigt, nicht veröffentlichen. Keine Migration und keine Live-Mitgliederdaten für den Test.

Lokale Prüfung: Unit-Tests, Produktionsbuild und Browser-Fixture für Eigentümerfilter, Pagination, Fehler/Wiederholung, gleiche Tage und Übergang in einen älteren Monat.
