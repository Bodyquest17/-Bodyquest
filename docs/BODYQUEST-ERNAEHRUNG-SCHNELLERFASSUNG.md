# Ernährung: Schnellerfassung

- Eine Textzeile beschreibt das Gericht. Lokale Erkennung ordnet Zutaten der Bibliothek zu und schlägt editierbare Mengen vor. Stückzahl und ausdrückliche Grammangaben werden berücksichtigt, unbekannte Zutaten nicht geraten.
- Beispiel: zwei Lachs-Toast-Sandwiches mit Käse und Frischkäse → ungefähr 100 g Toastbrot, 80 g Räucherlachs, 40 g Scheibenkäse und 30 g Frischkäse. Zwei Scheiben Brot pro geschlossenem Sandwich angenommen; Mengen und Werte sind keine Messung.
- Die 106 Bibliothekswerte sind generische Referenzwerte pro 100 g, keine Marken- oder Medizinangaben. Markenrecherche bleibt ein separater Vorgang. Auch ein richtig zugeordnetes Gericht kann weitere Zutaten enthalten.
- Nur die explizite Bestätigung „Ins Tagebuch“ speichert eine Mahlzeit in das bestehende lokale Protokoll; weder der Vorschlag noch ein Foto wird automatisch gespeichert.
- Das Foto bleibt zunächst als verkleinerte Vorschau im Browser. Erst nach individueller Einwilligung wird das JPEG zur Analyse an den konfigurierten Anbieter übermittelt. Die Antwort wird gegen die Bibliothek abgeglichen; unbekannte Bestandteile müssen ergänzt werden. Ein Bild kann versteckte Zutaten und tatsächliches Gewicht nicht bestimmen.
- Fotoanalyse bleibt ohne serverseitiges Opt-in, Vision-Modell und Schlüssel deaktiviert: BODYQUEST_HEALTH_MEAL_PHOTO=1 sowie BODYQUEST_HEALTH_OPENAI_KEY und BODYQUEST_HEALTH_OPENAI_MODEL. Budget, Datenschutz, Grenzwerte und Test mit nicht personenbezogenem Bild in einer isolierten Vorschau müssen vor Aktivierung geprüft werden. Keine echten Tagebücher oder Bilder für Tests verwenden.
- Ausgangsrevision 8e8db7e; kein Teil der Arena-Änderungen.
