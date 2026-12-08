# BQ3-088: privates Nachreichen in einer lokalen PostgreSQL-Testdatenbank

Dieser Entwurf ist **keine Migration, keine App-Route und keine Freigabe zur Produktion**. Er gehört nicht nach `supabase/migrations`. Der Test startet eine PostgreSQL-Datenbank nur im Speicher, verwendet vier synthetische Rollen und beendet sie nach der Prüfung. Es gibt keine DB-URL, keinen API-Key, keine echten Dateien/Accounts und keine XP-/Streak-Logik. Die Oberfläche bleibt der getrennte Entwurf [#102](https://github.com/Bodyquest17/-Bodyquest/pull/102).

## Lokaler Test

Im Testverzeichnis mit Node.js (ab Version 22): `npm install --no-save --package-lock=false --ignore-scripts @electric-sql/pglite@0.3.14` und `node --test test-contract.mjs`. Dazu ist weder ein Supabase-Zugang noch ein Server nötig. Siehe [PGlite](https://pglite.dev/docs/filesystems) und [PostgreSQL-RLS](https://www.postgresql.org/docs/18/ddl-rowsecurity.html).

## Was der Vertrag absichert

- Bei der Einreichung muss die bestehende, noch berechtigte Quest dem angemeldeten Athleten gehören. Die angezeigte Datumsangabe dient nur als Abgleich. Maßgeblich sind der gespeicherte Quest-Tag, die gespeicherte Zeitzone und die Serverzeit. Keine pauschale Nachreichfrist.
- Ein privater Medienbeleg ist hier nur eine interne synthetische Testquittung. Sie muss zur passenden Quest und zum Athleten gehören und zuvor validiert worden sein. Das erfüllt **keine** Aussage darüber, wann das Training wirklich stattgefunden hat.
- RLS liefert den Athleten nur eigene Einträge und dem Prüfer nur die explizit zugeteilten. Ein Objektpfad, Quittungskennzeichen und Rollenkennzeichen sind über die Leseberechtigung nicht abrufbar. Öffentliche Rollen haben keinen Zugriff. Direkte Schreiboperationen sind gesperrt.
- Der Primärschlüssel verhindert zwei Einreichungen für dieselbe Quest; die Entscheidung aktualisiert ausschließlich einen noch ausstehenden Datensatz. Rückgabe `false` führt zu keiner Änderung; die Oberfläche kann die eigene Liste erneut lesen, wenn die Antwort eines früheren Versuchs verloren ging. Ablehnung hat einen festen Grundcode. Niemand entscheidet den eigenen Nachweis. Vor der Annahme wird erneut geprüft, ob der Beleg weiterhin gültig und die Quest noch offen ist. Entzogene Prüfrechte sperren die Entscheidung sofort. Prüf- und Einreichungszeit sind unabhängig vom Quest-Tag.
- Die Testrolle als Identität gehört **nur** in dieses Fixture. Eine echte Supabase-RPC muss die vom Server verifizierte Identität und projektinterne Prüferregeln benutzen, nicht Eingabewerte aus dem Browser. Das ist noch nicht integriert oder getestet.

## Freigabegate

Vor einer Integrationsfreigabe in einer **separaten Testinstanz** die kanonische historische Quest-Zuordnung, deren Zeitzonenquelle, aktive Bestands-RPCs, verifizierte Benutzer-/Prüferrollen und konkurrierende Aktionen mit zwei Verbindungen prüfen. Für Medien getrennt prüfen: privater Bucket, serverseitig kontrolliertes Objekt und Eigentum, zeitlich begrenzter Zugriff, Dateityp und Größe, Löschen verwaister Uploads, Verhalten bei fehlgeschlagenem oder unterbrochenem Upload, Safari auf einem realen iPhone. Weder Aufnahmedatum noch EXIF-Daten als alleinigen Beleg nutzen. Existierende Nachweis-/XP-Regeln dürfen weder umgangen noch doppelt ausgeführt werden. Für diesen Entwurf wurde nichts davon an produktive Tabellen, Storage, Rollen oder API-Routen gehängt.
