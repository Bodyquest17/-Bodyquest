# BodyQuest Telegram – Verbindungsdaten, isolierter SQL-Entwurf

Dieser Entwurf ist **keine deploybare Migration**. SQL und Tests liegen bewusst außerhalb des regulären Migrationspfads. Die private Schema-Grenze `bq_crm_private` gehört ausschließlich in die separate BodyQuest-Datenbank. Nicht für Notdienst360 oder ein gemeinsam genutztes CRM übernehmen.

- Pro Inhaber gibt es einen Zustand für die Kopplung. Der Ausstellungsweg speichert ausschließlich den Hash und eine Fünf-Minuten-Frist. Eine bereits verbundene Zuordnung oder ein noch laufender Versuch wird nicht ersetzt. Nach privatem, geprüftem Telegram-Start verbraucht eine einzelne Datenbankänderung den Hash und speichert eine ausstehende Bestätigung mit neuer Frist. Die Telegram-Chat-ID bleibt privat.
- Erst der separate BodyQuest-Admin-Schritt bestätigt die exakte ausstehende ID. Beim Trennen muss die derzeit bestätigte ID noch passen. Das löscht Chat-ID, Verbindungs-ID und Prüfzeit; ein alter Bildschirm kann die neue Verbindung nicht entfernen. Ein expliziter Aufräumaufruf pro Inhaber entfernt nur *abgelaufene* Versuche; kein Scheduler ist eingebaut.
- Der Status liefert keine Chat-ID, Hashes, Namen, Nachweise oder Queue-Zahl. RLS ist aktiviert. Schema, Tabelle und Funktionen haben keine Zugriffsrechte für `PUBLIC`, `anon`, `authenticated` oder `service_role`. Die Funktionen sind keine public RPCs und laufen **nicht** als SECURITY DEFINER.
- Die SQL-Funktionen sind eine private Speichergrenze, **keine Anmeldelogik**: Sie prüfen nicht, ob die übergebene UUID tatsächlich der aktive BodyQuest-Inhaber ist. Ein künftiger von der Website getrennt geprüfter Adapter muss den aufrufenden Inhaber, aktive Rechte, Herkunft/CSRF, Webhook-Secret und private Telegram-Identität nachweisen, bevor ein dedizierter, minimal berechtigter Serverpfad die Operation ausführt. Keine öffentliche Route oder pauschale Service-Account-Berechtigung schaffen. `stage` setzt voraus, dass der Server den kanonischen Hash aus dem validierten Telegram-Token gebildet hat; er akzeptiert keine ungeprüfte Chat-ID aus einer Anfrage. Vor Integration müssen bestehende Handlerports und dieser atomare SQL-Zustand übereinstimmen, einschließlich Anzeige für „issued“ und Umgang mit einem ablaufenden Versuch.
- Offen: Datenbank-Adapter, Admin-Oberfläche, bestätigte Queue-Minimalabfrage und ein atomarer Versand-Claim mit erneuter Rechte-/Verbindungsprüfung, Aufbewahrung, getrennte Geheimnisse und Ende-zu-Ende-Staging. Keine realen Konten, Nachweise, Telegram-Nachrichten oder Rechnungen.

## Lokal nachprüfen

Die Fixtures nutzen isolierte Rollen, synthetische UUIDs und Chat-ID. Sie akzeptieren keine Datenbank-URL und verbinden sich nicht mit Supabase. Getestet mit PGlite 0.3.15 und nativer PostgreSQL-17-Laufzeit. PostgreSQL-Client und PGlite nur in einem temporären Verzeichnis installieren; keine App-Abhängigkeiten ändern.

```sh
PGLITE_MODULE=/tmp/fixtures/node_modules/@electric-sql/pglite/dist/index.js \
  node --test tests/fixtures/bq-crm-telegram-postgres.mjs
BQ_TEST_PG_BIN=/path/to/local/postgres/bin \
  BQ_TEST_PG_CLIENT=/tmp/fixtures/node_modules/pg/lib/index.js \
  node --test tests/fixtures/bq-crm-telegram-races.mjs
node --test tests/bq-crm-telegram*.test.mjs
```

Der native Test startet eine flüchtige PostgreSQL-Instanz mit ausschließlich lokaler Loopback-Adresse und erzeugt echte, konkurrierende Datenbanksitzungen. Geprüft: genau ein Erfolg für gleichzeitiges Ausstellen, Verbrauchen, Bestätigen und Trennen; keine Account-Daten im Status, keine Zustandsänderung für fremde IDs, Ablauf und Aufräumen, neue Bindung nach Trennen sowie keine API-Zugriffsrechte.
