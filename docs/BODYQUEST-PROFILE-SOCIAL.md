# Freiwillige Social-Media-Links im Athletenprofil

Instagram, TikTok und LinkedIn sind optional. Mitglieder können einen Profilnamen oder Profil-Link eintragen. Der Parser speichert ausschließlich den Namen und baut den öffentlichen HTTPS-Link aus einer festen Plattformadresse neu auf. Keine Trackingparameter, eingebetteten Widgets oder Kontoverknüpfungen. Löschen aller Felder entfernt den Datensatz; das Ersetzen eines Namens setzt seine Freigabe zurück.

Die Freigabe ist pro Plattform standardmäßig aus. Ausgegeben werden nur freigegebene Felder, wenn sowohl das öffentliche Profil als auch die Ranglisten-Teilnahme aktiv sind und das Mitglied in der aktuellen Rangliste erscheint. Die Links sind nur für angemeldete Mitglieder sichtbar. Rohdaten sind ausschließlich für den Eigentümer abruf- und änderbar. Die bestehende Profil- und Ranglistenlogik wird nicht ersetzt.

Dateien: die beiden Profilseiten, `components/SocialProfile.tsx`, `lib/socialProfiles.mjs`, `lib/socialProfiles.d.mts`, `tests/social-profiles.test.mjs`, `scripts/test-social-rls.mjs`. Additive Migration: `supabase/migrations/20261204150000_bodyquest_social_links.sql`. Die Migration ändert keine bestehenden Mitgliederdaten. Ohne Migration nicht zusammenführen.

Geprüft: 30 Unit-Tests, Build, Browser-Fixture auf 320 px und lokale PostgreSQL-Rollentests mit zwei Testmitgliedern und anonymer Rolle. In Supabase noch ausstehend: genaues BodyQuest-Projekt verifizieren, read-only Vertragsprüfung für `profiles` und `get_bodyquest_leaderboard().user_id`, Additivmigration zuerst im isolierten Ziel mit zwei Test-Accounts und PostgREST testen. Sicherstellen, dass `bq_profile_private` nie Teil der Data-API-Schemas ist, und dass Rechte, Ausblenden und Löschung wie geprüft funktionieren. Keine Prüfung mit echten Profil- oder Kontaktdaten. Notdienst360 ist kein Ziel.

Rollback: UI separat rückgängig machen; API-Zugriff zum sofortigen Ausblenden serverseitig widerrufen, optionale gespeicherte Links nicht automatisch löschen. Referenz: [Supabase: Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security).
