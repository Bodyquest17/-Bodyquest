# BodyQuest: Footer und Rechtstexte vorbereiten

Der Footer ist standardmäßig ausgeblendet. In `lib/bodyquestLegal.mjs` sind alle fünf Plätze leer. Die Seiten unter `/rechtliches/` sind dann nicht verlinkt und liefern keine Platzhalter. Regelt keine Einwilligungen und ist keine Prüfung der Veröffentlichungsreife.

## Was vor der Freigabe fehlt

- **Anbieter / Impressum:** Wer betreibt BodyQuest tatsächlich? Bestätigter vollständiger Name bzw. Firma, Rechtsform und Vertretung, veröffentlichungsfähige Anschrift und direkter BodyQuest-Kontakt. Register-/Umsatzsteuer- bzw. Wirtschafts-ID und andere ergänzende Angaben nur soweit tatsächlich vorhanden und einschlägig; keine private Steuer-ID. Keine Angaben von Notdienst360 übernehmen.
- **Datenschutz:** Tatsächliche Verarbeitung je Funktion und deren Einstellung abgleichen: Hosting und Logs, Registrierung und Konto, Fitness-/Ernährungsdaten und lokal gespeicherte Einstellungen, öffentliche Profile/Ranglisten, private Nachweise und Zugriffe, aktivierte KI/Fotos, Newsletter, Zahlungsanbieter und gegebenenfalls Metriken. Für tatsächlich verarbeitete Daten u. a. Zweck, Rechtsgrundlage, Empfänger/Verarbeiter, Speicherdauer, gegebenenfalls Drittlandtransfer, Kontakt und Rechte klären. Ein Code-Entwurf oder ausgeschalteter Schalter belegt keine tatsächliche Verarbeitung.
- **AGB und Widerruf:** Wenn Angebote verbindlich werden, vorher den tatsächlichen Leistungs- und Bestellablauf, Preis/Laufzeit, Vertragsbedingungen, Kündigung, Zahlungsweg und Verbraucherinformationen prüfen lassen. Der Footer ersetzt weder Checkout-Informationen noch andere erforderliche Mechanismen.
- **Newsletter:** Nur Verweis auf bestätigte Newsletter-Informationen; kein Formular und kein Versand. Vor einer tatsächlichen Anmeldung müssen Absender, Anbieter, Einwilligungsnachweis, Abmeldung und Datenschutz separat geklärt sein. Der Platz bleibt ohne freigegebene Datenschutzseite aus.

Referenzen für die Prüfung: [§ 5 DDG](https://www.gesetze-im-internet.de/ddg/__5.html), [DSGVO, Art. 13 und 14](https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX%3A32016R0679), [§ 312g BGB](https://www.gesetze-im-internet.de/bgb/__312g.html). Geltung und finalen Text für BodyQuest prüfen lassen.

## Technische Freigabe

Nur final bestätigte, tatsächlich zur Veröffentlichung freigegebene Angaben in den entsprechenden Slot als `{ approved: true, reviewedOn: "JJJJ-MM-TT", sections: [{ heading, paragraphs: [...] }] }` eintragen. Platzhalter und nicht öffentliche Details bleiben in privaten Entwürfen; dieses GitHub-Repository ist öffentlich. Footer und Zielseite verwenden dieselbe Freigabelogik und feste, interne Pfade.

Vor Live-Freigabe in einer separaten Vorschau öffentliche Start- und Registrierungsseite sowie eingeloggte Fußzeile auf schmalem Bildschirm prüfen. Jeder aktive Link muss aus allen Ansichten zur richtigen Seite führen. Inaktive Inhalte bleiben aus. Rücknahme: betreffenden Slot wieder auf `null` setzen und neu bereitstellen.
