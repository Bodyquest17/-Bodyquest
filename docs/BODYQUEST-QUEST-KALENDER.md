# Quest-Kalender
Unter **Quests → Verlauf → Kalender öffnen** lassen sich geladene vergangene Missionstage direkt anwählen. Die Tagesansicht zeigt die vorhandenen Missionen, ihren Status und die XP der als erledigt markierten Missionen. Blättern nach Tagen bleibt möglich.

Diese Ansicht verwendet die vorhandenen bis zu 60 geladenen Missionen. Keine neue Abfrage, keine Migration, keine Änderungen an Profilen, Nachweisen, Queststatus oder XP. Nachweise, Entscheidungsverlauf und Health-Daten sind nicht Teil dieses Releases.

Prüfung: `node --test tests/*.test.mjs`, Produktionsbuild und Browser-Test mit lokalem synthetischem Mitglied. Rücknahme: nur diesen Commit revertieren.

## Statusfilter
Verlauf und Kalender können auf erledigte, zu prüfende, abgelehnte oder offene Missionen eingegrenzt werden. Tage ohne Treffer werden beim Blättern übersprungen; die Tagesübersicht zeigt weiterhin den Gesamtstand des gewählten Tages. Der Filter wirkt ausschließlich auf bereits geladene Missionen. Ältere Missionen können weiterhin über das Archiv nachgeladen werden. Keine neue Datenbankabfrage oder Datenänderung durch den Filter.
