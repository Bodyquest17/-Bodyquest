# BodyQuest: Entwicklungsplan und Phase 1

**YOUR BODY. YOUR MISSION. YOUR LEGACY.**
**TRAIN. EARN. EVOLVE.**

Stand: 4. Dezember 2026. Ziel ist eine internationale Fitness-Gaming-Plattform mit einem sicheren, schrittweisen Ausbau der bestehenden App.

## Ausgangslage vor Phase 1

- Repository: `Bodyquest17/-Bodyquest`. Der unveränderte `main`-Stand für die Release-Vorbereitung ist `f28f4a06c9bc5866b87f03c838b7fee1504e9b3d`. Das ist ein Git-Referenzpunkt, kein Nachweis einer aktiven Produktionsversion.
- GitHub-Entwurf: #1. Vercel hat zwei Projekte am Repository gebaut (`bodyquest` und `bodyquest1`). Projekt, produktive Domain und Supabase-Zuordnung müssen vor dem Rollout eindeutig bestätigt werden. Keine Änderungen an Notdienst360.
- `main` enthält bereits Anmeldung, Mitgliederprofile, Admin-Nachweisprüfung, Arena, XP, Rangliste und Fortschritts-/Abzeichenansichten. Die Datenbankfunktionen, die nach einem geprüften Nachweis oder Arena-Training XP schreiben, sind im Repository nicht vollständig versioniert. Die privaten Nachweise verwenden `mission-proofs`; die tatsächlichen Storage-Regeln müssen in der Zielumgebung überprüft werden.
- Im Entwurf sind bereits Schwarz-Gold, neues Monogramm und App-Icons, Startanimation und öffentliche Startseite in zehn Sprachen, Tagesquests, persönliche Challenges, Videonachweise, Health-Produktsuche, optionale KI-Recherche und Barzahlungs-Codes vorbereitet. Lokale Tests sind kein Nachweis eines laufenden Supabase-Backends. Ein Teil der Unterseiten bleibt vorerst deutsch.
- XP darf nicht neu berechnet oder überschrieben werden, nur um Anzeige und Rang zu harmonisieren. `lib/xp.ts` berechnet die Anzeigestufe; `profiles.level` ist gespeichert. Beide müssen vor einem späteren Rang-/XP-Rollout gegen das produktive Modell abgeglichen werden. Für Ränge und XP-/Coin-Vergaben gilt: nur der Server entscheidet, Ereignisse müssen eindeutig und wiederholsicher sein.

## Phase 1: stabiler Einstieg, Design und Premium

- Verbindliche Stufengrenze: Level 1 bis einschließlich 5 kostenlos, Premium ab Level 6. 3 Monate 99,99 €, 6 Monate 349,99 €, 12 Monate 499,99 €. Einmalige Barzahlung mit kontogebundenem Freischaltcode. Vorhandene Mitgliedschaften, Freischaltungen, XP und Nachweise bleiben erhalten. Online-Zahlung, Bestätigungsmails und echte Abbuchungen sind nicht aktiv.
- Freischaltlogik, Mitgliedersuche und Preis-/Laufzeitsynchronisation getrennt in Frontend, Adminbereich und SQL testen. Verträge vorhandener RPCs und ein früherer Arena-Level-Gate werden in einer isolierten Datenbank geprüft. Keine Live-Daten zur Entwicklung verwenden.
- Markenslogans, Einheitsdesign und Dashboard verbessern. Sprachwechsel und Rechts-nach-links-Layout für Arabisch ausbauen. Rollout der zehn Sprachen pro Route und Funktion dokumentieren. Eine übersetzte Startseite ist nicht mit einer vollständig übersetzten App gleichzusetzen.
- Vor Freigabe den aktiven Vercel-Produktionsstand mit Projekt, Deployment-ID, Commit, Domain und Datenbankzuordnung notieren. Nur in einer isolierten BodyQuest-Vorschau aktuelle Supabase-Schema-/RLS-Regeln und bestehende Nutzerpfade prüfen. Einen Schema- und Backup-/Restore-Plan festhalten, bevor additive Migrationen in der Produktion laufen. Ein Vercel-Rollback setzt keine Datenbankmigration zurück.
- Release-Gate: getrennte Testrollen; Login/Registrierung, Level 5 und 6 mit und ohne bestehendem Zugang, Testcode einmalig, doppelte XP-Ereignisse, Profil-/Medienrechte, alte Fotos und neue kurze Videos, Quests/Challenges, mobile Ansicht, gefundene 404 und keine echten Zahlungen, Mails oder Pushes. Bei Ausfall Freischaltung/Preview stoppen statt Daten zu löschen.

## Ausbau nach der stabilen Basis

| Phase | Ergebnis und Reihenfolge | Sicherheitsgrenze |
| --- | --- | --- |
| 2 · Quests & Gaming | Tagesform und Zeitbudget ausbauen; stabile Trainings- und Nachweisereignisse; Ränge Rookie (1–5), Fighter (6–10), Warrior (11–20), Elite (21–35), Champion (36–50), Titan (51–75), Legend (76–99), Immortal (100+); persönliche Rekorde, Wochen-/Monatsmissionen, Badges mit Seltenheit, Streaks und Comeback; danach Boss-, Freundes- und saisonale Herausforderungen. | Zuerst idempotente XP-Ereignisse und stabile Arena-ID bei Wiederholung. Keine XP zurücksetzen. Regeneration belohnen, keine Zwangsserien. |
| 3 · Coach, Arena & Health | Trainingspläne, Alternativen, Berichte und belegte Recherche bei Bedarf; Übungsseite mit eigener Figur und fachlich geprüften Animationen; Ernährungstracker, Rezepte, Allergien/Präferenzen, Foto-Schätzungen klar kennzeichnen, Barcode-Scan, Schlaf/Körperverlauf; Apple Health und andere Integrationen gesondert technisch bewerten. | Keine Diagnosen. Externe KI nur mit minimalen Daten und bestätigter technischer/kostenbezogener Freigabe. Keine Gesundheitsdaten aus Profil oder Log ohne klaren Zweck und Einwilligung senden. |
| 4 · Verlauf & Kommunikation | Kalender und Tages-/Wochen-/Monats-/Jahresansicht; revisionsfähiger Verlauf von Nachweisen und Adminentscheidungen; In-App-Glocke, ungelesen und Deep Links; Ruhezeiten, Reminder und optionale Pushes erst nach Test. | Abgelehnte Altnachweise bleiben nachvollziehbar. Kein echter Versand in Preview, keine Marketingnachrichten ohne Einwilligung. |
| 5 · Community & Rewards | Ranglisten nach Zeitraum/Freunden, Profile/Badges, Anfragen und Duelle, Hall of Fame, freiwillige Share-Karten; BQ Coins mit unveränderbarem Buchungsjournal und sicherer Einlösung; Rewards, Newsletter mit Double-Opt-in sowie Gewinnspiele mit Adminverwaltung. | Keine Gesundheitsdaten öffentlich, Opt-in/Blockieren/Melden. Nur bestätigte Social-Links. Kein echter Newsletter, keine physischen Rewards oder verbindlichen Gewinne ohne Freigabe. |
| 6 · Shop & internationaler Ausbau | Zunächst Shop-Konzept; vollständige Sprachen und Regionen/Zeitzonen testen, App-Store-Vorbereitung, Optionen für späteren digitalen Checkout. | Kein Einkauf, kein Shop-Abo, keine Online-Zahlung ohne separate Freigabe und rechtlich/technisch bestätigte Voraussetzungen. |

## Pro Teil-Release festhalten

1. Änderungen und betroffene Dateien oder Routen, inklusive Übersetzungsstatus.
2. Datenbankänderungen bzw. ausdrücklich „keine angewendet“; sichere Reihenfolge und Rollback.
3. Getrennt dokumentieren: lokal bestandene Tests, Hosting-Vorschau, Tests gegen echtes Backend, Produktion.
4. Restpunkte und nächste kleine Arbeitseinheit. Status „fertig“ erst nach bestandener Prüfung in der dafür vorgesehenen Umgebung.

Weiterführend: [BodyQuest-Preview](BODYQUEST-PREVIEW.md), [Quests und Nachweise](BODYQUEST-QUESTS.md), [Premium](PREMIUM-BARZAHLUNG.md), [Health-Recherche](HEALTH-RECHERCHE.md).

Vorprüfung im eindeutig identifizierten BodyQuest-Projekt: `scripts/bodyquest-release-preflight.sql` liefert nur Schema-, Berechtigungs- und Bucket-Metadaten. Eine fehlende Funktion, öffentliche Nachweise oder direkt schreibbare XP-/Level-Spalten sind ein Stopp-Signal und werden vor einer Veröffentlichung geprüft. Die Abfrage ist kein Ersatz für getrennte Testrollen oder eine verifizierte Datensicherung.
