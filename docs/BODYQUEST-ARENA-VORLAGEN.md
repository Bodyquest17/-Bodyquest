# BodyQuest: Workout-Vorlagen

Vier Vorlagen im einklappbaren Abschnitt der Arena: Ganzkörper zu Hause, ruhiger Wiedereinstieg, Gym-Oberkörper und Gym-Unterkörper. Sie nutzen die 60 bestehenden auswählbaren Übungen. Das Hinzufügen behält die aktuelle Auswahl, fügt Übungen höchstens einmal hinzu und startet oder speichert nichts. Mitglieder ohne Workout-Zugang können die Vorlagen ansehen. Zugang und XP-Regeln bleiben unverändert.

Dateien: Arena-Seite, `components/ArenaRoutinePicker.tsx`, `lib/arenaRoutines.mjs`, Typen, `tests/arena-routines.test.mjs`. Keine Datenbankmigration und keine neuen API-Aufrufe.

Geprüft: 46 Unit-Tests, vollständiger Build, mobiler Chromium-Test (320 px) mit synthetischen Konten, Ergänzen und Bearbeiten, Vorschau ohne Freischaltung, expliziter Workoutstart und keine Speicherung. Rollback per Revert; vorheriger Stand `dc6dde6aae0bf2621534fa570c175d0beb677571`.
