# BodyQuest: kompakte Tagesquests

Die Quest-Seite zeigt zuerst offene Aufgaben, sofern welche vorhanden sind. Filter zeigen alle Aufgaben, offene Aufgaben (auch erneut einzureichende Nachweise), Nachweise in Prüfung oder erledigte Aufgaben. Der Tagesfortschritt zählt ausschließlich bestätigte bzw. abgeschlossene Aufgaben. Zunächst erscheinen nur drei Karten; weitere lassen sich auf Wunsch anzeigen. Ein Ladefehler ist nicht gleich ein leerer Tag. Der bestehende Verlauf-Slider bleibt erhalten.

Geändert: Quest-Seite, `components/TodayQuestList.tsx`, `lib/todayQuests.mjs` und Typen, `tests/today-quests.test.mjs`. Keine Migration oder Änderung an XP, Nachweisberechtigungen oder Speicherung. Die Ablehnungsbegründungen verwenden die bisherige RPC, werden aber nur noch einmal pro Abruf angefragt. Unbekannte Status erscheinen unter „Alle“, gelten aber nicht als bestätigt.

Prüfungen: 40 Unit-Tests, vollständiger Build, mobiler Chromium-Test (320 px) mit synthetischen Quests, Ladefehler und Wiederholung, Zählern und Filtern, Ablehnungsbegründung und bestehendem Nachweisdialog ohne Speicherung. Rollback per Revert; vorherige Revision `54c31c393bd973e216f80d31ee32b768989fce00`.
