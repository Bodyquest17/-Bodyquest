# BodyQuest Health: Recherche und Produktdaten

Die integrierte Orientierung funktioniert ohne zusätzliche Zugangsdaten. Die Online-Recherche ist optional und wird nur nach aktivem Einverständnis und Klick gestartet. Die Oberfläche kennt ausschließlich vier Themen. Der Server sendet nur einen fest hinterlegten öffentlichen Themenprompt an den Anbieter: keine Freitexte, Nutzer-IDs, Tagebuchwerte, Diagnosen, Session-Tokens oder Profilinformationen. Die Datenbank erhält keine zusätzlichen Health-Tabellen. Es wird keine KI-Unterhaltung gespeichert.

## Nur für das eigene BodyQuest-Vercel-Projekt

- `BODYQUEST_HEALTH_OPENAI_KEY`: privater, projektgebundener OpenAI-API-Schlüssel. Nicht als öffentliche Umgebungsvariable setzen und nicht in Git einchecken.
- `BODYQUEST_HEALTH_OPENAI_MODEL`: ein für das Projekt freigegebenes Modell mit Unterstützung für Responses API, `web_search`, Domain-Filter und erzwungene Toolwahl. Zuerst in Preview mit einem separaten Provider-Projekt prüfen: Erfolgreiche Suche, echte anklickbare Quellen, Zeitlimit und Ausfall.
- `NEXT_PUBLIC_SUPABASE_URL` und `NEXT_PUBLIC_SUPABASE_ANON_KEY`: vorhandene **BodyQuest**-Variablen für Sitzungsprüfung. Keine Datenbankmigration und kein Service-Role-Key nötig.
- `BODYQUEST_OFF_USER_AGENT`: optionaler identifizierender Clientname mit Supportkontakt für Open Food Facts. Der Standard nennt die BodyQuest-Projektseite.

Ohne beide OpenAI-Variablen wird kein externer KI-Aufruf ausgeführt. Nur authentifizierte Mitglieder können recherchieren; nur erlaubte Quellen-Domains und belegte Antworten mit anklickbaren Web-Annotationen werden angezeigt, sonst greift die integrierte Orientierung. Die vier statischen Themen werden pro Serverinstanz zwischengespeichert (Erfolg sechs Stunden, Fehler eine Minute). Dieses Caching ist **kein globales Kostenlimit**: Vor Live-Schaltung gilt ein separat eingerichtetes Budget/Monitoring beim Provider. Das Projekt führt keine automatische Hintergrundsuche durch. Die App ersetzt keine ärztliche Beratung und liefert keine Diagnosen, Therapie- oder Dosierungsanweisungen.

Produktsuche: Open Food Facts per Bezeichnung oder geschriebenem Barcode, Anfragen nur auf Knopfdruck, Zeitlimit und begrenzte Abfragen pro Instanz. Fehlende Nährwerte sind nicht mit 0 gleichzusetzen; nur Produkte mit vollständigen Basiswerten werden zur Übernahme angeboten. Die Nutzer können die Menge eingeben und alle übernommenen Werte vor dem Speichern korrigieren. Integrierte Basiswerte sind als Richtwerte gekennzeichnet. Speichern und Tagebuch-Datenschutz bleiben unverändert.

## Funktionsprüfung

```sh
node --test tests/health.test.mjs
npm run build
```

Manuell als BodyQuest-Mitglied: ohne Provider-Einstellungen integrierte Tipps prüfen; anschließend ausschließlich in BodyQuest-Preview Online-Anfrage mit zugelassenen Quellen prüfen. Nach einem Lebensmittel und einem Barcode suchen, z. B. einen Barcode von der eigenen Packung abtippen; Menge ändern, Werte übernehmen, editieren, speichern und den Tag neu öffnen. Ohne Netzwerk muss ein bekannter Grundnahrungsmittel-Treffer wie Banane weiterhin auswählbar sein. Bei einer fehlerhaften Online-Anfrage darf kein Eintrag erzeugt werden.

Schnittstellen: [OpenAI Responses Web Search](https://developers.openai.com/api/docs/guides/tools-web-search), [Open Food Facts API](https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/).
