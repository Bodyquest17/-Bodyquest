# BodyQuest: Vorschau vor Veröffentlichung

Diese Änderungen gehören ausschließlich in `Bodyquest17/-Bodyquest` und die zugehörigen **BodyQuest**-Projekte. Notdienst360 ist kein Testsystem für BodyQuest.

## Lokal prüfen

```sh
npm install
npm run build
node --test tests/*.test.mjs
```

Für die beiden SQL-Tests eine lokale PGlite-Installation verwenden (keine Produktionsabhängigkeit). Die Anweisungen stehen in den jeweiligen Dokumenten. Diese Tests nutzen ausschließlich Testdaten.

## Getrennte Vorschau

1. In Vercel das mit `Bodyquest17/-Bodyquest` verknüpfte BodyQuest-Projekt eindeutig identifizieren. Die Vorschau darf keine Produktionsdaten, Admin-Codes oder Schlüssel anderer Projekte verwenden.
   Vor dem Teilen `GET /api/release` auf der Vorschau aufrufen und `environment: "preview"` sowie die exakte Git-SHA mit dem verbundenen BodyQuest-Branch vergleichen. Die Antwort wird nicht zwischengespeichert, enthält keine Zugangsdaten und bestätigt lediglich den tatsächlich erreichbaren Code-Stand, nicht die Datenbankverbindung. Bei `unknown`, leerer oder abweichender SHA erst das Vercel-Deployment prüfen. Siehe [Vercel-Systemvariablen](https://vercel.com/docs/environment-variables/system-environment-variables).
2. In einem isolierten **BodyQuest**-Supabase-Projekt die vorhandenen Tabellen, RPCs und Storage-Regeln abgleichen, dann die Migrationen in Dateireihenfolge prüfen. Den bestehenden Nachweis-Bucket privat lassen. Keine Schemaänderung anwenden, wenn die Legacy-Prüfungen nicht erfüllt sind. Siehe [Quest-, Challenge- und Video-Prüfliste](BODYQUEST-QUESTS.md).
3. Mit getrennten Testmitgliedern und einem Testadmin prüfen: Tagesplan in mehreren Befindensstufen, Challenge-Start und doppelter Check-in, altes Foto und kurzes Video, Sichtbarkeit nur für berechtigte Konten; außerdem Barzahlungs-Code anlegen und einmalig einlösen. Kein reales Geld und keine realen persönlichen Dateien in Vorschautests. Siehe [Premium-Prüfliste](PREMIUM-BARZAHLUNG.md).
4. Food-Suche und Health-Orientierung zunächst ohne KI-Schlüssel prüfen. KI-Webrecherche nur mit eigenem begrenztem Provider-Projekt aktivieren und im Preview verifizieren. Siehe [Health-Recherche](HEALTH-RECHERCHE.md).

Keine Online-Zahlung, kein Bankkonto und kein automatischer Mailversand sind Teil dieses Rollouts. Vercel-Produktion und die bestehende Datenbank bleiben bis zur Freigabe unverändert.

## Gästetour ohne Konto

`/vorschau` zeigt den bestehenden adaptiven Quest-Generator anhand eines festen Beispielprofils und eines Beispieltags. Ziel und Tagesform wechseln direkt in der Oberfläche. Die Tour greift nicht auf Supabase zu, speichert keine Eingaben und ändert weder Quests noch XP. Sie ist nicht für Suchmaschinen indexiert. Der eigentliche Mitgliederbereich bleibt unverändert zugangsgeschützt.
