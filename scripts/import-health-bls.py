#!/usr/bin/env python3
"""Build a narrow offline catalog from the official German BLS 4.0 XLSX (requires openpyxl)."""
import argparse
import json
import re
import unicodedata
from collections import Counter
from pathlib import Path

# Every family gets a chance to appear before extra variants are included.
GROUPS = {
    "grain": ("BCEK", 4, "bulgur|couscous|quinoa|hirse|buchweizen|polenta|basmatireis|naturreis|jasminreis|reis natur|reis wild|reis parboiled|reisnudel|glasnudel|gnocchi|spätzle|schupfnudel|tortellini|tortelloni|vollkornteigware|hafer flocken|gerste|graupe|dinkel|roggen|weizenmehl|grieß|baguette|ciabatta|fladenbrot|pitabrot|tortilla|pumpernickel|vollkornbrötchen|sonnenblumenbrot|toastbrot|kartoffelkloß|kartoffelknödel|süßkartoffel|kartoffel geschält|bratkartoffel|reiswaffel"),
    "veg": ("GKH", 3, "rucola|feldsalat|eisbergsalat|romanasalat|chicorée|endivie|spinat|mangold|weißkohl|rotkohl|wirsing|sauerkraut|kohlrabi|rosenkohl|blumenkohl|brokkoli|grünkohl|pak choi|chinakohl|savoy|gemüsepaprika|chili|tomate|aubergine|zucchini|gurke|kürbis|zuckerschote|spargel|pastinake|steckrübe|rote bete|radieschen|rettich|stangensellerie|knollensellerie|fenchel|porree|schalotte|knoblauch|zwiebel|artischock|champignon|shiitake|pfifferling|austernseitling|mais gekocht"),
    "fruit": ("F", 3, "apfel|birne|quitte|nektarine|pfirsich|aprikose|pflaume|mirabelle|kirsche|erdbeere|himbeere|heidelbeere|brombeere|johannisbeere|stachelbeere|preiselbeere|cranberr|traube|wassermelone|honigmelone|cantaloup|orange|mandarine|clementine|grapefruit|zitrone|limette|mango|ananas|passionsfrucht|maracuja|kiwi|papaya|granatapfel|feige|dattel|rosine|banane|kaki|lychee|litschi|guave|physalis"),
    "legumes": ("HG", 4, "kichererbse|linse|kidneybohne|schwarze bohne|weiße bohne|mungbohne|borlotti|adukibohne|dicke bohne|limabohne|ackerbohne|sojabohne|edamame|erbse|tofu|tempeh|seitan|sojaschnetzel|lupine"),
    "meat": ("UVW", 3, "hähnchenbrust|hähnchenschenkel|hähnchen keule|pute brust|putenbrust|hühnerbrust|kalb filet|kalb schnitzel|kalbsbraten|rind filet|rind hüfte|rind roastbeef|rind hack|rinderhack|rind brust|rind schulter|rind beinscheibe|rind steak|rindersteak|rinderroulade|rind gulasch|lamm keule|lamm kotelett|lamm filet|lamm schulter|lammrücken|ente brust|wildschwein|hirsch|reh rücken|kaninchen|geflügelsalami|geflügelwurst|putensalami|rindersalami|wiener würstchen|lyoner|bratwurst|merguez|pastrami|bresaola|kochschinken|schwein filet"),
    "fish": ("T", 3, "lachs|thunfisch|seelachs|kabeljau|hering|makrele|sardine|sardelle|forelle|dorade|wolfsbarsch|zander|karpfen|heilbutt|scholle|seezunge|rotbarsch|matjes|garnelen|krabbe|muschel|tintenfisch|seeteufel|jakobsmuschel"),
    "dairy": ("MEQ", 3, "hühnerei|wachtelei|buttermilch|kefir|milch 3|vollmilch|magermilch|milch laktosefrei|schafmilch|ziegenmilch|joghurt|skyr|quark|körniger frischkäse|ricotta|mascarpone|feta|halloumi|mozzarella|gouda|emmentaler|edamer|maasdamer|parmesan|pecorino|gorgonzola|roquefort|brie|camembert|gruyère|bergkäse|harzer|schafkäse|ziegenkäse|schmand|crème fraîche|saure sahne"),
    "fat": ("QHS", 2, "olivenöl|rapsöl|sonnenblumenöl|sesamöl|erdnussöl|walnussöl|leinöl|kürbiskernöl|avocadoöl|kokosöl|kokosfett|butterschmalz|butter|margarine|erdnuss|mandel|haselnuss|walnuss|pekannuss|paranuss|pinienkern|cashew|pistazie|macadamia|sesam|sonnenblumenkerne|kürbiskerne|leinsamen|chiasamen|mohn"),
    "dish": ("XY", 2, "döner|falafel|lahmacun|pide|börek|couscous|bulgur|paprikaschote|gefüllte weinbl|kichererbsen|hummus|linsensuppe|kartoffelsuppe|kürbissuppe|tomatensuppe|nudelsuppe|gemüsesuppe|chili con carne|pizza|lasagne|bolognese|carbonara|risotto|paella|sushi|ramen|curry|reispfanne|gemüsepfanne|gyros|gulasch|rührei|omelett|pfannkuchen|kaiserschmarrn|maultasche|käsespätzle|kartoffelsalat|nudelsalat|krautsalat|rote grütze|milchreis"),
    "drink": ("N", 2, r"trinkwasser|mineralwasser|kaffee \(getränk\)|espresso|tee \(getränk\)|schwarztee|grüner tee|früchtetee|eistee|apfelsaft|orangensaft|traubensaft|karottensaft|tomatensaft|ananassaft|ananasnektar|apfelschorle|schorle|cola|limonade|haferdrink|sojadrink|mandeldrink|reisdrink"),
    "condiment": ("RSXQ", 2, "tomatenketchup|senf|sojasauce|sriracha|tabasco|mayonnaise|remoulade|salatdressing|tomatensoße|tomatensauce|pesto|ajvar|harissa|sambal|tahin|tzatziki|guacamole|apfelessig|balsamessig|essig|gemüsebrühe|hühnerbrühe|rinderkraftbrühe"),
    "other": ("DS", 2, "honig|ahornsirup|agavensirup|dattelsirup|schokolade|kakaopulver|marmelade|konfitüre|popcorn|kartoffelchips|salzstangen|haferkekse|butterkekse|brownies|käsekuchen|apfelkuchen|croissant|waffel"),
}
# These plain drinks have C/H/M codes instead of the N beverage group. Use exact
# codes, not a wider prefix that would classify cereals and dairy as beverages.
DIRECT_DRINK_CODES = (
    "C660000", "C660200", "C660300", "C650000", "C650200",
    "H800000", "H800100", "H800200", "H841100", "H841400", "H842400", "M2S8300",
)
EXCLUDED = re.compile(r"säugling|kleinkind|diätetisch|intramuskul|fettgewebe|hinterhaxe|rückenfett|verschnitt|nach stoffwechsel|spezialprodukt|lebensmittelzusatz", re.I)

def key(text):
    text = text.lower().replace("ß", "ss")
    text = "".join(c for c in unicodedata.normalize("NFD", text) if not unicodedata.combining(c))
    return " ".join(re.sub(r"[^a-z0-9]+", " ", text).split())

def select(input_rows, legacy):
    seen_names, seen_codes = {key(name) for name in legacy}, set()
    out = []
    for group, (prefixes, count, families) in GROUPS.items():
        pools = []
        for pattern in families.split("|"):
            # Small state limit per food family; prefer simpler labels, then prepared/raw alternatives.
            rx = re.compile(r"\b" + pattern, re.I)
            candidates = [
                (len(label), code, label, values) for code, label, values in input_rows
                if code[0] in prefixes and rx.search(label)
            ]
            pools.append(sorted(candidates))
        for _ in range(count):
            for candidates in pools:
                while candidates:
                    _, code, label, values = candidates.pop(0)
                    name_key = key(label)
                    if code in seen_codes or name_key in seen_names:
                        continue
                    seen_codes.add(code)
                    seen_names.add(name_key)
                    out.append([code, group, label, *values])
                    break
    by_code = {code: (label, values) for code, label, values in input_rows}
    for code in DIRECT_DRINK_CODES:
        if code not in by_code:
            raise ValueError(f"Expected BLS beverage missing or incomplete: {code}")
        label, values = by_code[code]
        if code in seen_codes:
            existing = next(row for row in out if row[0] == code)
            existing[1] = "drink"
        elif key(label) not in seen_names:
            seen_codes.add(code)
            seen_names.add(key(label))
            out.append([code, "drink", label, *values])
    return out

def load_xlsx(path):
    from openpyxl import load_workbook
    sheet = load_workbook(path, read_only=True, data_only=True).active
    rows = sheet.iter_rows(max_col=25, values_only=True)
    header = next(rows)
    indices = [
        next(i for i, value in enumerate(header) if str(value).startswith(field + " ") and "["
             in str(value)) for field in ("ENERCC", "PROT625", "CHO", "FAT")
    ]
    assert [header[i].rsplit(" ", 1)[-1] for i in indices] == ["[kcal/100g]", "[g/100g]", "[g/100g]", "[g/100g]"]
    for row in rows:
        code, name = row[:2]
        if not isinstance(code, str) or not re.fullmatch(r"[A-Z][A-Z0-9]{6}", code):
            continue
        if not isinstance(name, str) or len(name) > 102 or EXCLUDED.search(name):
            continue
        values = [row[i] for i in indices]
        if any(isinstance(v, bool) or not isinstance(v, (int, float)) or not 0 <= v <= cap
               for v, cap in zip(values, (1000, 100, 100, 100))):
            continue
        if sum(values[1:]) > 101:
            continue
        yield code, name, [round(v, 3) for v in values]

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("xlsx", type=Path)
    parser.add_argument("legacy_names", type=Path, help="JSON array with names to keep from the existing catalog")
    parser.add_argument("out", type=Path)
    args = parser.parse_args()
    rows = select(list(load_xlsx(args.xlsx)), json.loads(args.legacy_names.read_text()))
    print(dict(Counter(row[1] for row in rows)), len(rows))
    content = "// Max Rubner-Institut (2025) · BLS 4.0 · CC BY 4.0 · DOI 10.25826/Data20251217-134202-0\n"
    content += "// Selected rows. Each row is [BLS code, app category, label, kcal, protein, carbs, fat] per 100 g.\n"
    content += "export const blsRows = [\n" + "\n".join(
        "  " + json.dumps(row, ensure_ascii=False, separators=(",", ":")) + "," for row in rows
    ) + "\n];\n"
    args.out.write_text(content, encoding="utf-8")

if __name__ == "__main__":
    main()
