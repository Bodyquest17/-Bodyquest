# Apple Health: iPhone-Prototyp

Die veröffentlichte Website kann HealthKit nicht direkt verwenden. Dieser separate native SwiftUI-Prototyp fordert nach Tastendruck ausschließlich Leserechte für die Schrittzahl an. Er zeigt die mit HealthKit seit lokalem Mitternacht summierten Schritte an, aktualisiert beim Wechsel in den Vordergrund und auf Wunsch manuell. Keine Abfrage von Schlaf, Gewicht, Puls oder GPS. Kein Upload, keine Kontobindung, keine XP und keine Hintergrundabfragen. Ein abgeschlossener Berechtigungsdialog allein gilt nicht als Zugriff; ohne Daten zeigt die App keine erfundene Null. Der Prototyp ist keine Verbindung mit dem BodyQuest-Webkonto.

## Nächster Prüfpunkt

1. Auf einem Mac mit Xcode aus `ios/` mit XcodeGen `xcodegen generate` ausführen und `BodyQuestHealth.xcodeproj` öffnen. Eindeutige Bundle-ID und das berechtigte Apple-Entwicklerteam in Xcode auswählen. Apple-Konto, Vertragsannahmen, Kosten und Veröffentlichung sind nicht Bestandteil dieses Entwurfs.
2. HealthKit-Fähigkeit und Entitlement prüfen. Auf einem physischen iPhone signiert installieren und mit verweigertem, erlaubtem und nachträglich widerrufenem Zugriff testen. Schritte mit Apple Health vergleichen, auch wenn iPhone und Watch denselben Zeitraum aufzeichnen. Tageswechsel, Offlinebetrieb und Vordergrund-Aktualisierung prüfen.
3. Erst nach echter Geräteprüfung entscheiden, ob Werte lokal in eine native App eingebunden oder freiwillig ans BodyQuest-Konto synchronisiert werden. Für Kontosync nur Tagesaggregate, getrennte Einwilligung, löschbare Zuordnung, Zugriffstests; kein Tracking für Werbung oder Nutzerranglisten. Keine Supabase-Änderung in diesem Entwurf.

Apple-Dokumentation: [HealthKit einrichten](https://developer.apple.com/documentation/healthkit/setting-up-healthkit) und [statistische Abfragen](https://developer.apple.com/documentation/healthkit/executing-statistical-queries). Linux kann HealthKit nicht bauen oder auf einem iPhone verifizieren. Deshalb nicht in Produktion oder TestFlight veröffentlichen.
