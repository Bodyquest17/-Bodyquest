# BodyQuest-Rezeptbilder
- Verwende den exakten, stabilen Rezept-Schlüssel aus dem vorhandenen Katalog. Ein Bild zeigt das fertige Gericht samt Rezeptzutaten ohne zusätzliche Garnierungen. Keine Bilder von Personen, keine Platzhalter, keine Weiterleitungen zu fremden Bilddiensten.
- Die in `lib/healthMealImages.mjs` zugeordnete WebP-Datei liegt unter `public/meal-ideas/<id>-v1.webp`: 768 × 576, 4:3, höchstens 110 KiB und ohne Metadaten.
- Füge einen präzisen Alternativtext für das sichtbare Gericht hinzu. Die Oberfläche beschriftet die Bilder ausdrücklich als „KI-Serviervorschlag“. Originale werden außerhalb des Webprojekts aufbewahrt.
- Öffne diese kleine Route zum Testen: Ernährung → Rezepte → Mit Bild → Rezept öffnen. Beim Durchsuchen der Liste darf kein Rezeptbild geladen werden. Die App reagiert auf einen fehlgeschlagenen Bildabruf, ohne Zutaten oder Arbeitsschritte zu verbergen.
- `node --test tests/health-meal-images.test.mjs` vergleicht Zuordnung, Dateien und Budget. `scripts/test-health-meals-browser.mjs` prüft alle zugeordneten Bilder im tatsächlichen Rezeptbereich auf Desktop und bei 320 px.
