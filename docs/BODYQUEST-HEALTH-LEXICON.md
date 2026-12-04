# BodyQuest Health-Lexikon

Das deutschsprachige Lexikon in Health enthält 19 redaktionelle Einstiege zu Supplements, Ernährung, Training und Erholung. Fachverweise führen zu DGE, NIH ODS, WHO und CDC. Filter und Suche laufen im Browser. Der lokale Fragen-Assistent wählt passende belegte Einträge aus, meldet fehlende Treffer und leitet bei typischen Warnwörtern zur fachlichen Abklärung bzw. lässt bei akuten Warnzeichen keine Supplement-Antwort erscheinen. Er ist keine medizinische Triage und erkennt nicht alle Risikofälle.

Geändert: `app/(member)/health/page.tsx`, `components/HealthLexicon.tsx`, `lib/healthLexicon.mjs`, `lib/healthLexicon.d.mts`, `tests/health-lexicon.test.mjs`. Keine Datenbankmigration und keine neuen Provider-Aufrufe, keine Übermittlung oder Speicherung von Fragen, keine Änderung an Tagebucheinträgen.

Nächster Schritt: Die getrennt vorbereitete Online-Recherche zunächst isoliert mit freigegebenem Schlüssel, Ausgabenlimit und echten Quellenannotationen testen. Keine persönlichen Angaben oder offenen Fragetexte an Anbieter senden. Kein Versprechen, dass für jede Frage eine Studie existiert. Die Produktion nutzt ausschließlich das lokale Lexikon.

Qualitätssicherung: 26 Unit-Tests, vollständiger Build, mobiler Browser-Test (320 px) mit synthetischem Mitglied (Filter, nachprüfbare Links, bekannte/unbekannte Frage, Notfall-Hinweis, keine neuen externen Anfragen). Vier NIH-Links wurden über die offiziellen Seiten in der Websuche geprüft; der Cloud-CLI-Zugang wurde vom NIH abgewiesen. Rollback per Revert auf `main`; vorheriger Stand `3c86657caa970ce666b4479a7c64e1cbce1a0cb5`.

Ergänzung: Zink, Vitamin B12 und Schwarzkümmelöl sind als getrennte, belegte Begriffe im Lexikon und in der Coach-Fragenliste auffindbar. Die Artikel nennen keine Dosis, werben nicht für Produkte und unterscheiden die Grenzen der Evidenz von Gewürz- und Lebensmittelverwendung.
