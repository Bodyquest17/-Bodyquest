# BodyQuest: Release ohne Datenbankmigration

Dieser Schritt ändert die öffentliche Startseite, das Design der App, Dashboard-Kacheln und Rangdarstellung, nicht die gespeicherten Werte, den Login, Premium, die bisherigen Missionen oder die Nachweis-Uploads. Die Gästetour unter `/vorschau` läuft mit einem festen Beispielprofil und schreibt keine Daten. Der Mitgliederbereich behält zunächst seine bisherigen Schnittstellen.

Vorschau: `/api/release` muss Revision und Umgebung bestätigen. Der Live-Check verwendet ausschließlich öffentliche Seiten (keine echten Logins, Uploads oder Zahlungen). Die Dashboard-Oberfläche und die alte Nachweislogik werden zuvor mit einer lokalen Supabase-Testattrappe geprüft.

Die auf dem separaten Feature-Branch erarbeitete Missionserweiterung, neue Video-Uploads und die Premium-Migration sind nicht Bestandteil dieses Releases. Dafür ist weiterhin ein Test mit isoliertem BodyQuest-Backend nötig. Rollback: vorherigen Produktionsstand im selben Vercel-BodyQuest-Projekt wiederherstellen und die Änderungen auf GitHub revertieren. Keine DB-Wiederherstellung nötig.
