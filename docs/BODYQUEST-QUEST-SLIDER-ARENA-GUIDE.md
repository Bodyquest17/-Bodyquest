# Kompakter Quest-Verlauf und Übungsbibliothek

Der Quest-Verlauf zeigt jeweils nur einen Tag, vom neuesten zum ältesten. Tageswechsel funktionieren über zwei Schaltflächen, mit der Tastatur oder durch horizontales Wischen innerhalb der Karte. Der bisherige Datenabruf, Status, Nachweisdialog und Speicherfluss bleiben unverändert.

Die Arena enthält zusätzlich 24 Übungsanleitungen für zu Hause, Gym, Mobilität und Cardio mit individuellen Hinweisen. Filter und Suche gelten auch für die Bibliothek. Beide Übungslisten werden in kleinen Gruppen angezeigt. Die bislang buchbaren Übungen, der Pausentimer und die bestehende XP-Logik bleiben erhalten. Die neuen Anleitungen sind zum Nachschlagen und noch nicht als XP-Workout buchbar: Die Speicherung neuer Übungsschlüssel ist in einer getrennten Supabase-Testumgebung zu prüfen.

Dateien: Quest- und Arena-Seite, `components/QuestHistorySlider.tsx`, `lib/arenaGuide.mjs`, `lib/arenaGuide.d.mts`, `tests/arena-guide.test.mjs`. Keine Datenbankmigration. Die Hinweise sind allgemeine Informationen, kein persönlich abgestimmter Trainings- oder Rehaplan. [NHS: Kraft und Beweglichkeit](https://www.nhs.uk/live-well/exercise/strength-and-flex-exercise-plan-how-to-videos/).

Prüfungen: 28 Unit-Tests, Build, mobiler Chromium-Test (320 px) mit synthetischen Quests und Übungsansicht. Rollback per Revert auf `main`; vorheriger Stand `fae18d9e2b39b4af1317912f5f7bd6837b106596`.
