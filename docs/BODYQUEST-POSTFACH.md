# BodyQuest Postfach

- Athleten: **Profil → Nachrichten** oder **Mitteilungen → Nachrichten und Ankündigungen**. Eine private Unterhaltung mit dem Team und separater Tab für Ankündigungen.
- Admin: **Admin → Nachrichten**. Athleten auswählen, antworten, von sich aus schreiben, oder **Nachricht an alle → Vorschau → An alle senden**.
- Rundnachrichten sind nur in der App und nur für Athletenkonten verfügbar, die beim Versand ein Profil hatten. Kein automatischer Versand, kein E-Mail oder Push und kein Anlegen von Nachrichten beim Release.
- Das Postfach verwendet die vorhandenen, serverseitig geschützten BodyQuest-Adminrechte. Benutzername, Avatar und frei editierbare Metadaten sind keine Rollenbelege. Die Migration ändert keine bestehenden Rollen.
- Datenzugriff: Private Tabellen mit RLS ohne Client-Policies; angemeldete Konten haben ausschließlich Zugriff auf die eng begrenzten RPCs. Mitglieder können nur ihre eigene Unterhaltung oder ihre eigenen Rundnachrichten lesen. Nachrichten werden als Text gerendert.

## Freigabe und Rücknahme

Die sichtbaren Links und Routen bleiben im normalen Build aus. Nur `NEXT_PUBLIC_BODYQUEST_POSTBOX=1` beim Build schaltet diese Oberfläche frei. Der Wert ist kein Geheimnis und kein Ersatz für die serverseitigen Rollen und den getrennten Schreibschalter. Ein ausgerollter Build mit fehlender Variable benötigt weder Mail-Migration noch einen Aufruf an die Mail-RPCs.

1. Geprüfte Migration ausschließlich im BodyQuest-Projekt anwenden. Prüfen, ob Schema und RPCs vorhanden sind, die vorhandene Rolle nicht vom Client geändert werden kann und der anfangs ausgeschaltete Freigabeschalter Schreibzugriffe sperrt.
2. In einem isolierten Prüfbereich als Admin und zwei synthetische Nutzer die gerichteten Zugriffsprüfungen durchführen, ohne an reale Empfänger zu versenden. Bei Nur-Live-Datenbank dafür eine transaktionale Prüfung mit anschließendem Rollback einsetzen; echte Konten/Empfänger ausschließen.
3. Keine bestehenden Rollen ändern. Für den Admin-Test ein autorisiertes BodyQuest-Adminkonto oder eine isolierte Fixture nutzen. Keine E-Mail, UUID oder Geheimnisse in das Repository schreiben.
4. App-Revision und zunächst deaktivierten API-Status in der richtigen Umgebung verifizieren. In einer isolierten Vorschau mit `NEXT_PUBLIC_BODYQUEST_POSTBOX=1` neu bauen und alle Eintritte prüfen. Für Aktivierung später den Produktionsbuild gezielt mit dieser Variable bauen. Als autorisierter DB-Operator erst nach Verifikation einschalten: `update bq_mail_private.settings set enabled = true where singleton;`. Zugang im Browser am wirklichen Einstieg prüfen, Rundnachrichten im Live-Betrieb dabei nicht versenden.
5. Bei Rücknahme zuerst `enabled = false` setzen (stoppt neue Nachrichten), dann die UI-Variable entfernen und neu bauen. Bereits berechtigte Lesezugriffe lassen sich, falls erforderlich, separat über die RPC-Rechte sperren. Nachrichten nicht automatisch löschen.

## Reproduzierbare Tests

- PostgreSQL-Test (isoliert): `npm install --no-save @electric-sql/pglite`, dann `node scripts/test-mail-db.mjs`.
- Browser: lokal mit `NEXT_PUBLIC_BODYQUEST_POSTBOX=1 NEXT_PUBLIC_SUPABASE_URL=https://bq-fixture.invalid NEXT_PUBLIC_SUPABASE_ANON_KEY=fixture-key npm run dev -- --port 3028` starten. `node scripts/test-mail-browser.mjs` mit Playwright und Chromium ausführen; optional `PLAYWRIGHT_TEST_MODULE`, `CHROMIUM_BIN` und `MAIL_TEST_ORIGIN` festlegen. Der Test blockiert externe Anfragen und fängt alle simulierten Nachrichten im Browser ab.

- Abschaltprüfung: ohne `NEXT_PUBLIC_BODYQUEST_POSTBOX` starten und `MAIL_TEST_EXPECT_DISABLED=1 node scripts/test-mail-browser.mjs` ausführen. Links bleiben aus, direkte Routen liefern 404, kein Mail-RPC wird aufgerufen.
