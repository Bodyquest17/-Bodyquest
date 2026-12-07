# BodyQuest: Produktionsprüfung

Nach einem Release die 40-stellige, bereits für die Produktion vorgesehene Git-Revision gegen die Hauptdomain prüfen:

```sh
node scripts/verify-production-release.mjs <40-stellige-Git-SHA>
node --test tests/production-release-check.test.mjs
```

Der Check prüft ohne Anmeldung die Revision vor und nach den Seitenaufrufen. Für jede Route prüft es, ob das eigene JavaScript erreichbar und nicht leer ist. Bei Arena, Ernährung, Quests und Mitteilungen sucht er in den tatsächlich verlinkten JavaScript-Bundles nach Merkmalen bekannter Funktionen. Meldet die Release-API schon die neue Revision, liefert eine Seite aber noch ältere Dateien, bleibt die Prüfung rot. Sie löst keine Veröffentlichung aus.

Es werden keine Nutzerkonten, privaten Daten, APIs mit Schreibzugriff oder echten Missionsnachweise verwendet. HTTP- und Bundle-Prüfungen ersetzen weder geschützte Funktionstests im Browser noch eine iPhone-Abnahme.
