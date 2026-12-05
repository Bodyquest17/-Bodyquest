# Optionales Bundesland im Ranglistenprofil: Entwurf

Keine Produktionseinführung. Die UI ist standardmäßig ausgeblendet und ruft dabei keine neuen Endpunkte auf. Der ausschließlich unter `docs/schema` gespeicherte SQL-Entwurf wird durch die Migrationen nicht eingespielt; selbst bei einer bewussten isolierten Installation bleibt die Datenbankfunktion standardmäßig ausgeschaltet.

- Nutzer wählen freiwillig einen aus 16 Bundesland-Codes, keine genaue Position, Anschrift, Postleitzahl, Distanz, Alter oder Kontaktangaben. Keine IP-Auswertung, Ortung, Standortsuche, Werbung oder automatische Übernahme.
- Neu ausgewählte oder geänderte Felder starten privat. Freigabe erfordert einen getrennten Klick und Speichern, und die Eingabe kann ohne Änderung am übrigen Profil gelöscht werden.
- Ausschließlich der angemeldete Eigentümer besitzt einen engen Lese-/Änderungs-/Löschweg. Das Schema bleibt privat, ohne direkten Tabellenzugriff für App-Rollen. Privilegierte, gleich begrenzte Funktionen bleiben im privaten Schema; die öffentlichen RPCs laufen als Aufrufer. Datenbankseitig werden nur Mitglieds-ID, Code und Freigabe gespeichert. Löschung des Profilkontos löscht die optionale Angabe mit.
- Für das Ranglistenprofil liefert genau ein authentifizierter Endpunkt nur den Bundesland-Code, und nur für eine individuell freigegebene Angabe, aktiviertes öffentliches Profil, aktivierte Ranglisten-Teilnahme und aktuellen Platz unter Top 100. Es gibt keine öffentliche Rohdaten- oder Massenabfrage und keinen anonymen Abruf.
- Beide Datenbankrollen, Entzug, Löschen, die beiden Sichtbarkeitsschalter, Top 100 und der Datenbank-Aus-Schalter müssen isoliert in Staging geprüft werden. Gesundheits- und Social-Media-Daten werden nicht mitgelesen. Keine echten Konten verwenden.

Für ausschließlich lokale synthetische Prüfung: `node --test tests/leaderboard-region.test.mjs`, `node scripts/test-leaderboard-region-rls.mjs` (PGlite), Browser-Skript mit Fixture-Backend und Default-Off-Build. Der optionale lokale Browser-Testmodus baut mit `NEXT_PUBLIC_BODYQUEST_LEADERBOARD_REGION_ENABLE=1` und nutzt `BODYQUEST_TEST_REGION_ON=1`, niemals in Produktion.

Eine spätere Freischaltung erfordert eine verifizierte BodyQuest-Staging-Instanz, Rechte- und PostgREST-Prüfung mit anonymen und zwei künstlichen Konten, eine separate Freigabe und einen kontrollierten Deploy. Nicht das private Schema zur Data API hinzufügen. Zum Abbruch serverseitig `bq_region_private.settings.enabled` ausschalten und den Frontend-Schalter entfernen; vorhandene Daten nicht überraschend löschen. Keine Produktionsdaten zu Testzwecken ändern.

Referenz: [Supabase: geschützte Funktionen und Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security).
