# BodyQuest: Pausentimer in der Trainings-Arena

Ein freiwilliger Timer erscheint im aktiven Workout. Er bietet 30, 60, 90 oder 120 Sekunden sowie Anhalten, Fortsetzen und Zurücksetzen. Die App berechnet die Restzeit anhand einer Endzeit; nach Rückkehr in den Tab wird sie aktualisiert. Der Hinweis nach Ablauf ist sichtbar und für assistive Technik verfügbar. Es gibt keinen Ton, Push oder automatischen Trainingsschritt. Beim Verlassen des Workouts wird der Timer verworfen.

**Dateien:** Arena-Seite, `components/ArenaRestTimer.tsx`, `lib/restTimer.mjs`, `lib/restTimer.d.mts`, `tests/arena-rest-timer.test.mjs`. Keine Migrationen, keine Änderung an XP, Zugriff, Speicherung oder Workout-API. Die bestehende Sperre und die Absicherung gegen mögliche Doppelbuchungen bei Netzwerk-Retries sind nicht Teil dieses UI-Releases. Der nächste Backend-Schritt ist die Prüfung der bestehenden Zugriffs- und Vergaberegeln mit isolierten Testkonten.

**Prüfungen:** 23 Unit-Tests, Build, mobiler Chromium-Test (320 px) mit Testprofil: Gastumleitung, Start/Pause/Fortsetzen/Ablauf/Reset, kein horizontaler Überlauf, keine Datenbank-Schreibanfrage.

**Rollback:** Git-Revert dieses UI-Commits auf `main` und Produktionsrevision nach Vercel-Deployment prüfen. Vorheriger geprüfter Stand: `a7bae819147ae480af67b1cbae25a4403cef47a8`.
