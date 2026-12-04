# Phase 2: Ränge, Erfolge und zuverlässiger Arena-Abschluss

Stand: 4. Dezember 2026. Dieser Stand ist eine Änderung für den BodyQuest-Entwurf, kein Produktionsrelease.

## Umsetzung

- **Arena:** `app/(member)/arena/page.tsx`, `lib/arenaCompletion.mjs`, zugehörige Typen und Tests. Ein nicht bestätigter Abschluss kann mit derselben Vorgangs-ID und exakt denselben Sätzen/Gewichten erneut gesendet werden. Mehrfachklicks sind blockiert. Die App speichert diese Wiederholungsdaten nicht im Browser; beim Verlassen der Seite verfallen sie. Ein bereits bestätigtes Workout wird nicht erneut gesendet, wenn nur die Verlaufsanzeige nicht aktualisiert werden konnte. Die echte Datenbank muss bestätigen, dass der vorhandene Server-Endpunkt je Vorgangs-ID höchstens einmal XP vergibt.
- **Ränge:** `lib/ranks.ts`, `components/RankBadge.tsx`, XP-Anzeige, Dashboard, Profil und Ranglistenansichten. Rookie (1–5), Fighter (6–10), Warrior (11–20), Elite (21–35), Champion (36–50), Titan (51–75), Legend (76–99), Immortal (ab 100). Maßgeblich ist das vorhandene gespeicherte Level. Keine Änderung an der XP-Formel, gespeicherten Werten oder Ranglistenfreigabe. Bei widersprüchlichem XP-Fortschritt zeigt die Oberfläche keine zweite Levelzahl.
- **Halle der Erfolge:** `app/(member)/fortschritt/page.tsx` zeigt vorhandene Erfolge als filterbare persönliche Galerie. Ein Ladefehler ist nicht gleich null Punkte oder null Erfolge. Die bestehenden Vergaberegeln und Kennzahlen bleiben erhalten; neue Badges wurden in diesem Schritt nicht in der Datenbank angelegt.
- **Sprachen:** die Onboarding-Schritte und die Mitglieder-Challenges ergänzen die bestehende Auswahl in zehn Sprachen. Eigene Challenge-Texte von Admins bleiben im Original. Ziel-IDs, gespeicherte Profile und Geschäftsregeln bleiben unverändert. Weitere Unterseiten stehen weiterhin in der Übersetzungsübersicht offen.

## Tests und Veröffentlichung

- Geprüft werden Produktionsbuild, autonome Unit-/SQL-Fixturetests und lokal simulierte Browser-Abläufe. Der Browser-Test für Arena simuliert einen fehlgeschlagenen ersten Abschluss und bestätigt zwei Anfragen mit identischer ID und identischen Daten. Die echte XP-Vergabe muss separat in der richtigen Vorschau geprüft werden.
- In GitHub bleibt `main` unverändert. Es wurden keine Supabase-Migrationen, Datenänderungen, neuen Tarife, Zahlungen oder Nachrichten ausgelöst.
- Die laufende App verwendet eine andere Supabase-Instanz als die im Marketplace bislang sichtbare Zusatzressource. Ohne Freigabe der tatsächlich genutzten produktiven Instanz werden keine Quests, XP, Accounts oder Nachweise migriert; Backend-Tests mit Testdaten gehören zuerst in eine isolierte Vorschau.

## Nächster Abschnitt

1. Bei freigegebenem Backend bestehenden XP-RPC im Testsystem mit identischer Vorgangs-ID und absichtlich verspäteter Antwort prüfen.
2. Bestehende Achievement-Definitionen und Vergabeereignisse inventarisieren, dann zusätzliche nicht-kompetitive Badges und Wochen-/Monatsmissionen mit idempotenter Vergabe ergänzen.
3. Weitere vorhandene Seiten lokalisieren. Fortschritt, Training und Gesundheitsdaten bleiben privat; keine Veröffentlichung oder Übersetzung persönlicher Inhalte ohne Einwilligung.

## Folge-Update: Missionsverlauf und Gästetour

- `/quests` zeigt einen persönlichen 7-/30-Tage-Überblick nach Missionsdatum. Nur bereits bestätigte XP-Missionen zählen, Regenerationstage werden separat ausgewiesen. Bei unvollständiger Antwort oder Fehler zeigt die App keine irreführenden Nullen. Die Abfrage liest vier Felder für die angemeldete Benutzer-ID. Keine Änderungen an XP, Freigaben, vorhandenen Missionskarten oder Supabase-Schema.
- `/vorschau` ist eine separate interaktive Tour für den heutigen Quest-Ansatz mit Beispielprofil. Die Seite braucht keine Anmeldung, speichert keine Eingaben und nimmt keine Gutschriften vor.
- `/api/release` erlaubt den Abgleich von Preview/Produktion und Git-Revision. Erreichbarkeit dieses Endpunkts ist kein Nachweis eines funktionierenden Datenbankzugriffs.
- Der Verlauf wird mit isolierten Browser-Fixtures geprüft; die Existenz der bestehenden Spalte `daily_missions.user_id` und ihre Zugriffsregeln müssen in der echten BodyQuest-Instanz bestätigt werden. Falls das Schema abweicht, bleibt die optionale Übersicht bei „nicht vollständig geladen“.
