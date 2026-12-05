# BodyQuest: Trainingsverlauf in der Arena

- „Letzte 10“ zeigt bis zu zehn abgeschlossene Workouts.
- „7 Tage“ fragt heute und die sechs vorherigen lokalen Kalendertage separat ab. Der Tagesstreifen und die Summe berücksichtigen bis zu 100 Workouts; die kompakte Detailliste zeigt höchstens die zehn neuesten. Die Begrenzung wird bei mehr Treffern sichtbar erklärt.
- Beide Ansichten lesen ausschließlich vier bisherige Anzeigefelder und filtern serverseitig nach dem angemeldeten Konto. Bestehende Row-Level-Security, Tabellen, Workout- und XP-Logik bleiben unverändert.
- Abfragefehler werden klar von einer leeren Woche unterschieden. Beim Konto-Wechsel lädt die Ansicht neu.
- Prüfung: Unit-Tests für lokale Kalendertage, Browser-Fixtures für Desktop und 320 px, null Produktionsdaten oder Schreibzugriffe.
