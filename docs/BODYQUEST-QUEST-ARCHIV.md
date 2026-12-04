# Quest-Verlauf: ältere Missionen nachladen

Lädt in 60er-Schritten und übernimmt ältere Tage in den Kalender. Die Sortierung nach Datum und ID verhindert Lücken an Tagesgrenzen. Bestehende Daten bleiben sichtbar, wenn eine weitere Seite nicht geladen werden kann.

Freigabeprüfung am 4. Dezember 2026: Im BodyQuest-Projekt ausschließlich Tabellenmetadaten und Policies gelesen. `daily_missions.user_id` und `id` sind UUIDs, `mission_date` ist ein Datum. RLS ist aktiv; die Leseregel lautet `auth.uid() = user_id`. Der Browser fordert ausschließlich die benötigten fünf Spalten an und schränkt jede Seite zusätzlich auf das eigene Konto ein.

Tests: 67 Unit-Tests, Produktionsbuild und Browser-Fixture für Eigentümerfilter, Pagination, Fehler/Wiederholung, gleiche Tage und Übergang in einen älteren Monat. In isoliertem PostgreSQL mit identischer SELECT-Policy: Zwei synthetische Mitglieder sehen nur eigene Daten, anonyme Rolle sieht keine. Keine echten Mitgliederdaten gelesen oder geschrieben, keine Migration. Rücknahme: Archiv-Commit und diese Freigabedokumentation revertieren.
