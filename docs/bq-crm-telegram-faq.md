# BodyQuest: Telegram-Hilfe und Quest-Tipps (optionaler Entwurf)

Der Antwortbaustein ist nicht mit Telegram verbunden und standardmäßig aus. Test: `node --test tests/bq-crm-telegram*.test.mjs`.

| Anfrage im privaten Chat | Antwort |
| --- | --- |
| `/start`, `/help`, `/hilfe` | Themenübersicht |
| `/quests`, `/aufgaben`, „Was ist eine Quest?“ | Wo Regeln und Anforderungen stehen |
| `/tipps`, „Tipps für Quests!“ | Überschaubare Aufgabe wählen und im Alltag einplanen |
| `/nachweis`, „Wie reiche ich einen Nachweis ein?“ | Einreichung und Status in BodyQuest, keine Bilder oder Angaben in Telegram |
| `/admin`, `/pruefung`, `/nachweise`, `/erinnerungen` | Nur für den separat verknüpften, aktiven BodyQuest-Inhaber: Hinweise und Button zum geschützten Admin-Bereich |

Nur eingebaute Antworten zu allgemeinen Themen, kein Sprachmodell, keine Gesundheitsberatung, keine persönlichen Punkte, Fotos, Videos, Namen, Nachweisdetails oder automatisierten Freigaben. Unbekannte Fragen werden nicht an andere Dienste weitergegeben und niemals in Antworten wiedergegeben. Der Bot kann nichts im BodyQuest-Konto bearbeiten. Die Übersicht und Freigabe bleiben im geschützten Admin-Bereich.

Bei einer späteren Integration nur [authentifizierte Telegram-Webhook-Updates](https://core.telegram.org/bots/api#setwebhook) zum Handler geben, [Bot-Befehle](https://core.telegram.org/bots/features#global-commands) konfigurieren, keine Gruppen oder Inline-Funktionen zulassen, nichts mit personenbezogenem Inhalt in Logs schreiben und das Sendevolumen begrenzen. Tokenhaltiges `/start …` gehört ausschließlich in den bestehenden [Kopplungs-Handler-Vertrag](bq-crm-telegram-handlers.md) und darf nicht in der Hilfe oder einem Chat-Log landen. Der Inhaber-Port prüft die aktive Rolle, private Bindung, Opt-in und Widerruf in BodyQuest; er benötigt keine Mitgliedertabelle. Keine Route, kein Datenbank-Trigger, kein Bot-Token und kein Versand sind Teil dieses Entwurfs.
