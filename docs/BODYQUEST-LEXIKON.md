# BodyQuest-Lexikon und Lebensmitteldaten

Das Lexikon durchsucht Wissensartikel und die lokale Lebensmitteldatenbank. Bei Lebensmitteln führt der Treffer direkt in die Portionsberechnung. Es werden nur die gewählte Menge und die Werte des ausgewählten Eintrags verrechnet. Die Eingabe löst keine externe Suche aus; Open Food Facts ist wie zuvor separat und manuell auslösbar.

## Datenherkunft

- **Referenzdaten:** Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0, Deutsche Nährstoffdatenbank. [DOI und Download](https://blsdb.de/download), DOI `10.25826/Data20251217-134202-0`, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de). BodyQuest verwendet eine Auswahl, ordnet sie App-Kategorien zu und rundet die importierten Zahlen auf bis zu drei Dezimalstellen. Es werden genau die Werte für Energie (ENERCC), Protein (PROT625), verfügbare Kohlenhydrate (CHO) und Fett (FAT) je 100 g verwendet. Nicht interpretierbare, fehlende oder unplausible Angaben werden ausgelassen, nicht durch null ergänzt. BLS-Durchschnittswerte sind keine Produktetiketten.
- **Sucuk:** Drei Egetürk-Erzeugnisse nach öffentlich einsehbarer Herstellerdeklaration. Die Quellen stehen am jeweiligen Produkt. Die Marke oder Sorte wird nicht aus einem nicht eindeutigen Suchwort als zutreffend angenommen.
- **Bestand:** Die bisherigen Suchnamen bleiben erhalten, damit gespeicherte Favoriten und die Mahlzeiten-Eingabe weiterhin funktionieren. Bei drei eindeutigen Doppelungen (Haferflocken, gekochter Bulgur, gekochter Couscous) ersetzt der referenzierte BLS-Wert die alte Schätzung, ohne Name oder Portionsvorgabe zu ändern. Bereits gespeicherte Mahlzeiten bleiben unverändert.

## Reproduzierbarer Import

Offizielle DE-XLSX aus dem BLS-4.0-Download entpacken (nicht die Komponentendatei), dann mit Python 3 und openpyxl:

```sh
node --input-type=module -e 'import { originalFoods } from "./lib/healthFoodCatalog.mjs"; console.log(JSON.stringify(originalFoods.map(x => x.name)));' > /tmp/bodyquest-bls-existing.json
python scripts/import-health-bls.py /pfad/zur/BLS_4_0_Daten_2025_DE.xlsx /tmp/bodyquest-bls-existing.json lib/healthFoodBlsData.mjs
node --test tests/health-food-*.test.mjs tests/health-lexicon.test.mjs
```

Der Import behält zuerst die bisherigen kuratierten Einträge in ihrer Rangfolge. Danach kommen die übrigen zulässigen Einträge mit unterscheidbaren Namen, vollständigen Makros und stabilen BLS-Codes hinzu. Roh, gegart und Rezeptvarianten bleiben getrennt. Detailwerte sind FIBT, SUGAR, FASAT, K, CA, MG, FE, ZN und VITC pro 100 g; fehlende Werte bleiben leer. Die App berechnet daraus aktuell keine vollständige Mikronährstoff-Tagesbilanz für Lebensmittel. Die öffentliche Markensuche ist separat; bei Basis pro 100 ml, Grenzwerten oder unklaren Makros führt sie zur manuellen Etiketteneingabe.

Veröffentlichte Eingabedatei: `BLS_4_0_Daten_2025_DE.xlsx`, SHA-256 `524bbefe25b691f5cb3de7a9f3e27fa2967aebfeabf217d99414ba7806e78c60`. Der Import erzeugt 16 kleine Quellmodule im Ordner `lib/bls-data`; die Tabelle und ihre Quelldatei werden nicht mit Benutzerdaten verbunden. Die offizielle 4.0-Download-Datei wurde am 06.12.2026 erneut mit der verwendeten Kopie abgeglichen.
