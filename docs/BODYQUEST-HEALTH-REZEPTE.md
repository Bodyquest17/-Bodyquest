# BodyQuest: Mahlzeiten und Rezepte

`/health#health-meals` ergänzt Ernährung um 34 eigene Rezeptideen: Frühstück, Hauptmahlzeiten oder Snacks. Volltextsuche über Rezept und Zutaten, vier Ernährungsstile und optional maximal 20 Minuten Aufwand. Vier Ergebnisse pro Seite, jeweils nur ein Rezept geöffnet. Mengen sind Richtwerte für eine Portion; bei den Overnight Oats kommt zur Aufwandszeit noch Zeit im Kühlschrank hinzu. Keine errechneten Nährwerte oder individuellen Ernährungsvorgaben.

Der bisherige Essen-Tab, gespeicherte Mahlzeiten und Kalorien bleiben unverändert. Rezepte greifen nicht auf Profilwerte zu, speichern nichts ins Tagebuch und benötigen keine Datenbank, Produkt-API, Abonnements oder Berechtigungen.

Der lokale Playwright-Test (`node scripts/test-health-meals-browser.mjs`) nutzt eine App auf 127.0.0.1:3018 mit dem Fixture-Supabase-Host `https://bq-fixture.invalid`. Geprüft werden Tabwechsel, Filter, Browsernavigation und unveränderte Tagebuchdaten auf Desktop und bei 360 px.

Rezepte lassen sich zusätzlich per Stern merken. „Nur gemerkte Rezepte“ lässt sich mit Suche, Kategorie, Ernährungsstil und Zeitfilter kombinieren. Die Rezepte bleiben pro Konto in diesem Browser; keine Datenbankspeicherung, keine Übernahme ins Tagebuch.
