# BodyQuest Premium: neue Tarifübersicht

| Laufzeit | Einmaliger Gesamtbetrag |
| --- | ---: |
| 3 Kalendermonate | 99,99 € |
| 6 Kalendermonate | 349,99 € |
| 12 Kalendermonate | 499,99 € |

Die Tarifübersicht zeigt geplante Konditionen, kein bereits verfügbares Kaufangebot. Vorgesehen ist einmalige Barzahlung, dann ein persönlicher Einmalcode, ohne Verlängerungsautomatik. Level 1 bis 5 sind als kostenlose Stufen vorgesehen. Keine Online-Zahlung, kein Versand und keine Abbuchung.

Frontend: `app/premium/page.tsx`, `components/PremiumPriceCards.tsx`, `components/PremiumUnlock.tsx`, `app/(member)/profil/page.tsx`; Admin-Übersicht: `app/admin/mitgliedschaften/page.tsx`. Zentrale Preise in `lib/premiumPlans.ts`. Die neuen Beträge werden im Admin klar von Alttarifen getrennt; der bisherige Generator bleibt erreichbar und hat unveränderte Berechtigungen. Nicht für die neuen Pakete verwenden. Vorhandene Codes, Laufzeiten und XP bleiben unverändert.

Keine Produktivmigration. Der vorbereitete Barzahlungs-/Code-Entwurf liegt separat auf `feature/bodyquest-gold-upgrade` (Doku: `docs/PREMIUM-BARZAHLUNG.md`). Isoliert geprüfte SQL-Fixtures decken alle Preise, Rollen, Konto-Bindung, Einmaligkeit, Laufzeitverlängerung und Legacy-Zugänge ab. Vor Freigabe den echten BodyQuest-Vertrag und die Level-5/6-Grenze in einem getrennten Ziel prüfen. Nicht gegen die Notdienst360-Datenbank ausführen.

Prüfungen des UI-Releases: 30 Unit-Tests, vollständiger Build, mobiler Chromium-Test (320 px) mit synthetischen Konten, alte Codeeinlösung ausschließlich über die bestehende RPC als Fixture, kein echter Zahlungsvorgang. Rollback per Revert; vorherige Produktionsrevision `52a996e85e7a9a25accc0e1722483046977103a5`.
