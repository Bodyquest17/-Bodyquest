# BodyQuest: Körperdaten und rotierende Startbegrüßung

Der Verlauf ist oben auf „Mein Weg“ zu finden. Nutzer können zwischen Gewicht und den bisherigen Messgrößen umschalten und die letzten 30 Tage, 90 Tage oder alle Einträge auswählen. Fehlende Werte werden nicht als 0 angezeigt. Die Zeitabstände auf der Kurve entsprechen den tatsächlichen Kalendertagen. Einzelmessungen stehen einklappbar zur Verfügung. Zahlen werden neutral dargestellt, ohne Bewertung der Gewichtsrichtung. Abruf- und Speicherwege wurden nicht geändert; nichts wird öffentlich angezeigt.

Das schwarz-goldene Intro beginnt mit „Hallo“ in der gewählten Sprache und wechselt während des Countdowns dekorativ durch alle zehn Begrüßungen. Die darauffolgende App-Sprache bleibt unverändert. Zielzeit für einen schnellen Aufruf um 250 ms auf rund 2,37 s erhöht. Screenreader bekommen nur die gewählte Begrüßung; reduzierte Bewegung unterdrückt die Rotation. Keine Änderung an Auth, XP, Zahlungen oder Supabase.

Dateien: Fortschrittsseite, `components/MeasurementTimeline.tsx`, `lib/progressMeasurements.mjs` und Typen, `components/HomeIntroLoader.tsx`, Intro-CSS, `lib/home-locale.ts`, Start-Timing, Tests. Geprüft: 44 Unit-Tests, vollständiger Build sowie mobiler Chromium-Test (320 px) für Datumsbereiche, Einzelwerte und Begrüßungsrotation. Rollback per Revert; vorherige Revision `f3f1201e2c0a990a814bde9380d19d5dfd8694b7`.
