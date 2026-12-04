# BodyQuest Premium: Barzahlung mit Freischaltcode

Level 1–5 bleiben kostenlos. Ab Level 6 sind die erweiterten Funktionen über eine Mitgliedschaft freischaltbar. Die Trainings-Arena verwendet dafür die serverseitige Zugangsprüfung; diese lässt Level 5 zu, ohne Premium zu markieren. XP, Profile und vorhandene Mitgliedschaften werden nicht umgeschrieben.

| Einmalige Barzahlung | Laufzeit |
| --- | --- |
| 99,99 € | 3 Kalendermonate |
| 349,99 € | 6 Kalendermonate |
| 499,99 € | 12 Kalendermonate |

Mitgliedschaft und Code verlängern sich nicht automatisch. Es gibt keine Online-Zahlung, keinen automatischen E-Mail-Versand und keine Abbuchung. Die tatsächliche Barzahlung wird außerhalb der App entgegengenommen; anschließend bestätigt ein Admin den Erhalt in **Admin → Mitgliedschaften**. Der Code ist kontogebunden, 30 Tage lang einlösbar und wird nur einmal im Klartext angezeigt. Er sollte privat übergeben werden. Einlösen ist in **Profil → Premium** oder in der **Trainings-Arena** möglich. Eine bestehende befristete Mitgliedschaft wird verlängert, statt bei der Einlösung Zeit zu verlieren.

## Vor der Freigabe

- Nur für das Supabase-Projekt **BodyQuest** prüfen und erst in einer getrennten Datenbankumgebung anwenden. Keine Änderung an Notdienst360.
- Die bestehende geschützte Adminprüfung `public.is_bodyquest_admin()` muss zu den tatsächlichen BodyQuest-Mitgliedsrollen passen. `profiles.id` muss der Supabase-Auth-ID entsprechen; `profiles.level` muss das echte Level sein.
- Legacy-RPCs `bq_admin_search_members`, `bq_my_premium_status()`, `bq_redeem_premium_code(text)`, `arena_redeem_code(text)`, `arena_has_access()` und `arena_complete_session(jsonb,uuid)` müssen in der Zielumgebung überprüft werden. In `bq_my_premium_status()` werden die Felder `is_premium` und `premium_until` erwartet.
- Die Migration legt nur separate Zahlungs-/Code-Datensätze und Berechtigungen an; alte Daten und Einmalcodes bleiben unangetastet. Der Arena-Gatekeeper behält die Legacy-Prüfung bei und berücksichtigt zusätzlich die Premium-Zugänge. Vor einer Produktivfreigabe prüfen, dass die tatsächlich eingesetzte Arena-Abschlussfunktion diesen Gatekeeper aufruft und in weiteren geplanten Premium-Bereichen dieselbe Berechtigung gilt.
- In einer Testumgebung: als Test-Admin echte Test-Fixtures (kein Geld) nutzen, alle drei Beträge prüfen, fremdes Mitglied und erneute Einlösung blockieren, den Level-5-Ablehnungsfall bei der Codeausgabe und die kostenlose Arena-Nutzung in Level 5 bestätigen und nach Ablauf die Arena-Sperre prüfen. Nach einem Verbindungsfehler keine zweite Barzahlung anlegen, bevor der erste Vorgang serverseitig kontrolliert wurde.
- Neue Pakete werden im Profil nicht angeboten, solange der Server nicht exakt dieselben drei Tarife und Level 6 als Mindestlevel liefert. Vor einer produktiven Veröffentlichung Funktion und Projektzugriffe im Preview prüfen. Der SQL-Fixturetest ersetzt keine Prüfung des tatsächlichen Datenbankschemas.

Fixturetest mit temporär installiertem PGlite (keine neue Produktionsabhängigkeit):

```sh
npm install --prefix /tmp/bodyquest-sql-test @electric-sql/pglite
NODE_PATH=/tmp/bodyquest-sql-test/node_modules node --test tests/premium-cash-sql.test.cjs
```
