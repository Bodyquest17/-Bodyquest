# BodyQuest: Lokalisierung von Onboarding und Challenges

Die vier Onboarding-Schritte und die Mitgliederansicht für Challenges nutzen die bestehende Auswahl `bodyquest.locale`: `de/en/tr/ar/fr/es/it/pl/uk/ru`. Abgedeckt sind Überschriften, Bedienelemente, optionale Profilfelder, Hilfetexte, Validierung, Ladezustände und die acht eingebauten Hauptziele. Für Arabisch sind Textausrichtung und lokal eingegebene Ziffern berücksichtigt. IDs der Ziele, Supabase-Payloads, Challenge-Regeln und die Berliner Tagesgrenze wurden nicht geändert.

Die App übersetzt ausschließlich fest integrierte Oberfläche und die drei unveränderten eingebauten Challenges. Eigene Challenge-Texte und Missionsinhalte aus der Datenbank bleiben im Original. Nichts wird automatisch an einen Übersetzungsdienst gesendet.

`node --test tests/onboarding-challenge-locales.test.mjs` prüft Vollständigkeit, Platzhalter und Zahleneingabe. Für die Browserprüfung die vier Onboarding-Schritte und die Challenge-Lade-, Leer-, Start- und Fortschrittsansicht auf Deutsch sowie einer lateinischen und einer RTL-Sprache prüfen. Eine personalisierte Challenge muss mit dem Originaltext angezeigt werden. Andere Routen können `localizeBodyQuestText` für übersetzte Zahlen und benannte Platzhalter weiterverwenden.
