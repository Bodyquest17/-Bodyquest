# BodyQuest: Profilfreigaben, Werbung, Rechtstexte

## Drei getrennte Zwecke

- Ranglistenprofil: bestehende sichtbare Spieldaten und künftig freiwillig ein Bundesland aus einer Liste. Eigener, nicht vorgewählter Schalter. Kein Alter, Geburtsdatum, Wohnort, Radius, Kontaktadresse, Gesundheitswert oder Nachweis im öffentlichen Profil. Die vorhandenen Social-Links bleiben ein eigener Schalter pro Link. Neue Social-Links starten privat; zuvor gespeicherte Entscheidungen werden nicht umgedeutet.
- Konto und Support: E-Mail nur für den vereinbarten Betrieb des Kontos und notwendige Kommunikation. Keine Aufnahme in Marketing-Listen aufgrund von Konto, Ranglisten- oder Erinnerungseinstellungen. Admin-Zugriff nur für eine serverseitig geprüfte Rolle mit konkretem Zweck, keine pauschale Einsicht in private Daten und kein Export als Standard.
- Newsletter: freiwillige, leere Checkbox mit klarem Thema und Absender: „Ich möchte per E-Mail BodyQuest-Neuigkeiten, Fitness-Tipps und gelegentliche Angebote erhalten. Ich kann mich jederzeit über den Abmeldelink abmelden.“ Datenschutzhinweis daneben, Bestätigung per E-Mail. Keine Kopplung an Registrierung, Rangliste oder Premium. Einwilligungsnachweis und Widerruf nur so lange aufbewahren, wie für belegbare Zwecke erforderlich; Fristen vor Aktivierung festlegen. Kein offenes Tracking oder Profiling im Grundsetup.

## Status und Versandfreigabe

| Status in der Administration | Versand |
| --- | --- |
| Nicht angemeldet oder nicht nachweisbar | gesperrt |
| Bestätigung offen | nur angeforderte Bestätigungsmail, kein Newsletter |
| Bestätigt (Zweck Newsletter, passende Version, kein späterer Widerruf) | grundsätzlich berechtigt, erst nach Versandfreigabe |
| Abgemeldet | gesperrt, auch bei einer bereits eingeplanten Kampagne |

Automatisierte Abfragen müssen den Status vor jedem Versand erneut serverseitig prüfen. Nur erwartete Empfänger mit nachweisbarer Einwilligung; kein Import alter Mitglieder als Abonnenten. Statusübersicht zunächst aggregiert. Individuelle Kontaktfunktionen benötigen einen eng begrenzten, protokollierten Zugriff und eine passende Rechtsgrundlage für den konkreten Kanal und Zweck. Kein Marketingzugriff über die bisherige Admin-Oberfläche ohne nachgewiesene serverseitige Rollenprüfung.

## Veröffentlichung

- Impressum: Betreibername und ggf. Rechtsform/Vertretung, ladungsfähige Anschrift, Kontakt-E-Mail, ggf. Register und tatsächlich vorhandene Kennungen. Keine Daten aus anderen Projekten übernehmen.
- Datenschutz: konkrete Verarbeitungen und Rechtsgrundlagen, Empfänger/Verarbeiter, Prüfergebnis zum Drittlandtransfer, Speicherfristen, Rechte und Beschwerden. Vercel- und Supabase-Verträge, Subdienstleister, Regionen und Logs tatsächlich prüfen. Eine EU-Region allein ersetzt diese Prüfung nicht. Gesundheits- und Nachweisdaten getrennt prüfen; nicht fürs Ranking oder Marketing freigeben.
- Bei kostenpflichtigem Online-Abschluss: Angebots- und Vertragsablauf inkl. Laufzeiten, Zahlung, Widerruf, ggf. Kündigungsfunktion und Pflichtinfos prüfen. Nutzungsbedingungen sind keine Datenschutzerklärung.
- Newsletterentwurf separat halten, bis Betreiber, Absenderdomain, Verarbeiter, Supabase-Rollen, Widerruf, Zustellschutz und synthetischer Bestätigungs- und Abmeldetest feststehen. Keine Mails an echte Mitglieder und keine produktiven Datenänderungen im Entwurf.

Quellen: [§ 5 DDG](https://www.gesetze-im-internet.de/ddg/__5.html), [DSGVO Art. 5, 6, 7, 9, 13, 28, 44 ff.](https://eur-lex.europa.eu/eli/reg/2016/679/oj/deu), [§ 7 UWG](https://www.gesetze-im-internet.de/uwg_2004/__7.html), [§ 312d BGB](https://www.gesetze-im-internet.de/bgb/__312d.html), [Vercel DPA](https://vercel.com/legal/dpa).
