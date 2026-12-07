# BodyQuest: vollständige Übungsabdeckung

Ziel: 123 eigenständige Übungseinträge mit jeweils einer konkreten Ausführungserklärung, einer passenden Demonstration und einer Anatomieansicht. Die Ausgangsversion führt 104 eindeutige Einträge (60 Workout-Übungen und 44 Anleitungen), davon 12 mit Mini-Clip. Zusätzlich zu den fehlenden Medien sind bis 123 weitere geeignete, eigenständige Übungen mit allen drei Bestandteilen nötig. Keine IDs oder Clips nur zur Zählung duplizieren.

`node scripts/audit-arena-coverage.mjs` meldet Ist-Stand und fehlende Teile nach Übungs-ID. `--release` schlägt fehl, bis alle Einträge Daten für alle drei Teile haben und die Zielanzahl erreicht ist; der Check ersetzt keine manuelle Prüfung von Technik, Bildbewegung, Musikfreiheit, Haupt-/Hilfsmuskeln und mobiler Bedienung. Bei Dehnungen und Gleichgewicht klar Muskelbereiche statt Kraftwirkung markieren. Ein Clip darf nur bei identischer Bewegung und passendem Gerät wiederverwendet werden. Umsetzung als vollständige Runde prüfen, bevor die Gesamtdeckung als live gemeldet wird.

Quellen für die aktualisierten Eigengewichts-Erklärungen: [NHS – einfache Kraftübungen](https://www.nhs.uk/live-well/exercise/strength-exercises/), [Mayo Clinic – Rumpfübungen](https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/core-strength/art-20546851) und [ACE – Übungsbibliothek](https://www.acefitness.org/resources/everyone/exercise-library/).

Umgesetzt: 60 Workout-Einträge und 63 separate Anleitungen. Jeder Eintrag öffnet eine konkrete Ausführung, eine anschauliche Vorder-/Rückansicht und einen dreiphasigen schematischen Mini-Clip. Die Clips sind Original-Animationen ohne Ton, keine Videoaufnahmen. Bei isolierten Bewegungen werden keine künstlichen Hilfsmuskeln ergänzt; Dehnung und Mobilität sind als Bewegungsfokus beschriftet. Die Anatomieansicht ersetzt keine individuelle Beratung.

Mit reduzierter Bewegung bleiben die Phasen manuell steuerbar. Der Browser-Test für die echte Arena-Route verwendet ein lokal simuliertes Mitglied und prüft die drei Bestandteile sowie die Clip-Steuerung und mobile Breite; es werden keine echten Konten verändert. Die Datenprüfung überprüft die Gesamtabdeckung unabhängig vom Browser.

## Ausbau ohne Füllübungen

Ziel pro sinnvoll abgrenzbarem Bereich: 40–50 inklusive vorhandener Übungen. Zuhause/Gym zählen jeweils geführte Einträge und Workout-Einträge zusammen; Mobilität, Cardio und Regeneration werden getrennt geführt. Equipment-, Schwierigkeits- oder Tempovarianten sind nur eigene Übungen, wenn sich die Ausführung sichtbar unterscheidet. Für Entspannung und Ausdauer ist eine kleinere, gute Auswahl besser als dieselbe Bewegung mit einem anderen Namen. Jeder neue Eintrag braucht drei visuelle Phasen, eine konkrete Anleitung und korrekt gekennzeichnete Muskeln bzw. Bewegungsfokus. Der geöffnete Übungseintrag zeigt den Mini-Clip vor dem Text.

Erste Ausbau-Runde: Zuhause +1 (Schienbeine), Gym +1 (Schulterheben), Mobilität +1 (Rotation), Cardio +1 (Boxschritt), Regeneration +1 (Fersensitz).

### Zweite Ausbau-Runde

Weitere 12 eigenständige Übungen: vier für Mobilität (Sprunggelenk, seitliche Hüfte, Brust am Türrahmen und Schulterrotation), vier für Cardio (inklusive zwei sitzender Optionen) und vier für Regeneration (Nacken, hintere Schulter, Beinrückseite und sanfter Kniezug). Jede Karte enthält einen Clip mit drei Phasen, individuelle Bewegungshinweise und markierte Bereiche. Bei Mobilität und Regeneration wird kein Krafttrainingseffekt behauptet.

| Bereich | Anzahl nach Ausbau |
| --- | ---: |
| Zuhause | 49 |
| Gym | 45 |
| Mobilität | 21 |
| Cardio | 14 |
| Regeneration | 11 |
| Gesamt | 140 |

Die beiden Kraftbereiche liegen damit im gewünschten Korridor. Bei den drei übrigen Bereichen werden nur später einzeln geprüfte Bewegungen ergänzt; 40 pro Bereich sind noch nicht erreicht und sollten nicht durch bloße Varianten oder Duplikate erzwungen werden.

### Dritte Ausbau-Runde

Weitere zwölf eigenständige Anleitungen und Clips: vier für Mobilität (Rumpf- und Hüftbewegung), vier für Cardio (Ruderergometer, Step Jack, niedrige Sprünge, dosierter Richtungswechsel) und vier für Regeneration (Unterarm, Trizeps, seitlich gelagerter Oberschenkel und entspannte Atmung). Die Sprünge setzen gewohnte Sprungbelastung voraus und nennen eine Alternative ohne Sprung. Geräte, Kontaktpunkte und Bewegung bleiben sichtbar; Regeneration erfordert keine Leistungskennzahl.

Neue exklusive Counts: Zuhause 49, Gym 45, Mobilität 25, Cardio 18, Regeneration 15 (152 insgesamt). Einige Bodyweight-Karten sind in der Arena zusätzlich unter Mobilität oder Cardio auffindbar, zählen jedoch nicht doppelt.

### Vierte Ausbau-Runde

Weitere 18 Karten mit je drei Phasen, sechs pro Schwerpunkt: Mobilität (Brustkorbrotation, Fußkippen, Schulterblätter, isolierte Hüftrotation, Handgelenk und seitlicher Rumpf), Cardio (Laufband, Armergometer, Wasser, Kreuzschritt, Fersencurls, Richtungsmarsch) und Regeneration (Adduktoren, tiefe Wade, Unterarmstrecker, Sitzvariante fürs Gesäß, Rücken am Stuhl und Brustöffnung am Boden).

Neue exklusive Counts: Zuhause 49, Gym 45, Mobilität 31, Cardio 24, Regeneration 21 (170 insgesamt). Verschiedene Geräte und Ausgangslagen zählen nur als eigene Anleitung, wenn sie einen anderen Bewegungsablauf, Belastungszweck oder einen praktischen Zugänglichkeitsvorteil haben. Die 40 sind für die drei kleineren Bereiche noch nicht erreicht.

### Mobilität: 40 eigenständige Übungen

Neun Ergänzungen für Wirbelsäule, Schulter, Hüfte, Sprunggelenk, Nacken, Ellenbogen und Unterarm: Katze/Kuh, Unterarmdrehung, Armkreisen, Abrollen im Stand, 90‑90-Hüftbeuge, Handtuchhilfe, Brustkorböffnung in Bauchlage, Kinngleiten und aktive Ellenbogenbewegung. Die Clips zur Rückenwölbung und Unterarmdrehung geben in der Darstellung zusätzliche Bewegungshinweise. Alle Karten zeigen konkrete Start-, Bewegungs- und Endanweisungen.

Neue exklusive Counts: Zuhause 49, Gym 45, Mobilität 40, Cardio 24, Regeneration 21 (179 insgesamt). Cardio und Regeneration bleiben getrennte Ausbauziele.

### Cardio: 40 eigenständige Übungen

16 neue Karten zeigen fünf Geräteabläufe (Stepper, Sitzergometer mit Lehne, Airbike, SkiErg und Treppenmaschine), Trainings- und Springseil, Varianten im Sitzen und im flachen Wasser sowie Fußarbeit, Springen und eine niedrige Plattform. Animierte Pedale, Hebel, Kabel und Seile machen die Geräteabläufe sichtbar; jede Karte hat eine konkrete Ausführung und drei unterscheidbare Phasen. Kleine Sprünge werden nur bei bereits sicherer Sprungtechnik vorgeschlagen und nennen eine Alternative ohne Sprung.

Neue exklusive Counts ohne Mehrfachzählung: Zuhause 49, Gym 45, Mobilität 40, Cardio 40, Regeneration 21 (195 insgesamt). Das zusätzliche Regenerationsziel bleibt offen.

### Regeneration: 40 eigenständige Übungen

19 neue Karten ergänzen leichte Roll- und Ballbewegungen für unterschiedliche Regionen, gezielte Dehn- und Lockerungspositionen im Sitzen, Stehen und Liegen sowie abgestützte, ruhige Bewegungen und Atemabläufe. Die Karten versprechen keine medizinische Wirkung und setzen weder Tempo noch Wiederholungszahlen oder XP voraus. Die Bilder markieren Hände/Finger und Füße/Zehen dort, wo sie tatsächlich der Bewegungsfokus sind. Geräteclips zeigen jeweils, wo Rolle oder Ball Kontakt haben und wann der Druck wieder gelöst wird.

Neue exklusive Counts ohne Mehrfachzählung: Zuhause 49, Gym 45, Mobilität 40, Cardio 40, Regeneration 40 (214 insgesamt).

## Ausbau der Vorlagen und Calisthenics

85 Vorlagen: 20 Zuhause, 20 Gym, 15 Calisthenics und weiterhin je zehn für Mobilität, Cardio und Regeneration. Kraftvorlagen lassen sich nach fünf Schwierigkeitsstufen filtern, alle Bereiche nach primärem Muskelziel. Die Schwierigkeit beschreibt die Bewegungsanforderung, nicht eine Pflicht zu hohem Gewicht oder Training bis zum Versagen.

Calisthenics gruppiert vorhandene geeignete Anleitungen separat und ergänzt fünf feste-Stange-/Barren-Anleitungen mit eigener schematischer Dreiphasenfigur. Dies sind Anleitungen, keine neuen buchbaren Trainings-/XP-IDs. Keine Cross-Listings doppelt gezählt: 219 eigenständige Übungen im Gesamtkatalog. Die fünf neuen Übungen liegen kanonisch unter Zuhause und sind auch über Calisthenics erreichbar. Die Gym-Übungsliste bleibt bei 45; die Zahl der Gym-Vorlagen ist von zehn auf zwanzig gestiegen.

Zweiter Ausbau: je fünf neue eigenständige Gym- und Zuhause-Anleitungen mit Technik, Muskelzuordnung und einem eigenen schematischen Ablauf. Danach 50 Gym- und 59 Zuhause-Übungen einschließlich der dort zugeordneten Calisthenics-Anleitungen, 229 eindeutige Arena-Übungen gesamt. Die 85 Trainingsvorlagen und ihre buchbaren Übungs-IDs bleiben unverändert.
