# Ernährung: kompakte Lebensmittelauswahl

Ernährung erscheint weiter oben in Health. Zehn Auswahloptionen (alle Lebensmittel und neun Gruppen) ordnen die 42 vorhandenen Lebensmittel, darunter Fleisch, Fisch, Hülsenfrüchte, Gemüse, Obst und Milchprodukte. Die Suche steht direkt unter der Kategorie und filtert lokal. Vier Vorschläge zunächst, weitere in kleinen Gruppen. Portion und Makros erscheinen erst nach Auswahl. Tagesprotokoll und manuelles Formular sind einklappbar; die Übernahme öffnet das Formular, speichert aber nichts automatisch.

Markensuche ist separat und wird nur per Klick gestartet. Fehlende Nährwerte sind nicht 0; solche Treffer werden nicht importiert. Keine Änderung an gespeicherten Werten, Berechnungsregeln, Datenbank oder Verbindungszugriffen.

Geändert: Health-Seite, `lib/healthFoodCatalog.mjs`, `lib/healthFoodCatalog.d.mts`, `tests/health-food-categories.test.mjs`. Geprüft: 36 Tests, Produktionsbuild, mobiler Chromium-Browser (320 px) mit synthetischen Daten, lokaler Suche, Mengenberechnung, Bestätigung und simulierter Marken-Suche. Rollback per Revert; vorherige Revision `26fdadec4cdcefc816b1d4a796f63fe23bfd8321`.
