# Rangliste und Athletenprofile

Die Top 100 zeigt neben dem unveränderten Level und den Gesamt-XP die bereits im Dashboard verwendeten Ränge. Die Reihenfolge stammt weiterhin unverändert aus `get_bodyquest_leaderboard`. Profile sind direkt aus der Liste erreichbar, sofern die bestehende Antwort eine gültige Profil-ID enthält. Die Detailseite nutzt weiterhin ausschließlich den aktuellen Ranglisten-Datensatz; für fehlende Mitglieder gibt es keinen direkten Profilzugriff. Foto-Platzhalter und Bildvergrößerung mit Tastaturbedienung verbessern die mobile Ansicht.

**Dateien:** beide Leaderboard-Seiten, `components/LeaderboardAvatar.tsx` und `components/LeaderboardPortrait.tsx`. Datenbank, Sichtbarkeitseinstellungen, Profil- und Gesundheitsdaten, XP und RPCs werden nicht verändert. Wochen-/Monatsrangliste und Freundesliste sind nicht Teil dieses Releases.

**Prüfungen:** 23 Unit-Tests, vollständiger Build sowie mobiler Chromium-Test (320 px) mit synthetischen Ranglistendaten. Geprüft: Ränge, Profilnavigation, fehlende IDs, Bildfehler, Vergrößerung, Escape und Fokus, fehlender Ranglisten-Eintrag, keine zusätzlichen Backend-Abfragen.

**Rollback:** Git-Revert auf `main`, danach tatsächliche Vercel-Produktionsrevision prüfen. Letzter bekannter Stand: `fec3119e102c34201908596430e97fa87d2a2629`.
