import { everydayMealIdeas } from "./healthMealIdeasEveryday.mjs";

export const mealCategories = [
  ["all", "Alle"],
  ["breakfast", "Frühstück"],
  ["lunch", "Mittagessen"],
  ["dinner", "Abendessen"],
  ["snack", "Snacks"],
];
export const mealStyles = [
  ["all", "Alle Ernährungsstile"],
  ["plant", "Pflanzlich"],
  ["vegetarian", "Vegetarisch"],
  ["fish", "Mit Fisch"],
  ["meat", "Mit Fleisch"],
];

const idea = (id, name, category, style, minutes, ingredients, steps, overnight = false) => (
  {id, name, category, style, minutes, overnight, ingredients: ingredients.split("|"), steps: steps.split("|")}
);

// Original meal ideas. Amounts are for one portion, not a nutritional prescription.
export const mealIdeas = [
  idea("apfel-zimt-porridge", "Apfel-Zimt-Porridge", "breakfast", "plant", 12,
    "50 g Haferflocken|200 ml ungesüßter Haferdrink|1 kleiner Apfel|1 EL Walnüsse|½ TL Zimt",
    "Haferflocken und Haferdrink im Topf unter Rühren aufkochen und kurz köcheln lassen.|Den Apfel würfeln und zusammen mit dem Zimt in den Porridge rühren. Walnüsse darübergeben."),
  idea("skyr-beeren-schale", "Skyr-Beeren-Schale", "breakfast", "vegetarian", 5,
    "200 g Natur-Skyr|100 g frische Beeren|35 g Haferflocken|1 EL Sonnenblumenkerne",
    "Beeren waschen und abtropfen lassen.|Skyr glatt rühren, mit Haferflocken, Beeren und Sonnenblumenkernen anrichten."),
  idea("bananen-hafer-pancakes", "Bananen-Hafer-Pancakes", "breakfast", "vegetarian", 20,
    "1 reife Banane|1 Ei|45 g Haferflocken|2 EL Milch|1 TL Rapsöl|2 EL Naturjoghurt",
    "Banane zerdrücken und mit Ei, Haferflocken und Milch zu einem dicken Teig rühren.|Kleine Kleckse im Öl bei mittlerer Hitze auf beiden Seiten ausbacken, bis sie innen gestockt sind. Joghurt dazu servieren."),
  idea("rauchiger-tofu-toast", "Rauchiger Tofu-Toast", "breakfast", "plant", 12,
    "120 g Naturtofu|2 Scheiben Vollkornbrot|5 Cherrytomaten|1 TL Rapsöl|½ TL geräuchertes Paprikapulver|1 Prise Salz",
    "Tofu mit einer Gabel zerdrücken und mit Öl, Paprikapulver und Salz in der Pfanne anbraten.|Tomaten halbieren und kurz mitbraten. Auf getoastetem Brot anrichten."),
  idea("pilz-spinat-omelett", "Pilz-Spinat-Omelett", "breakfast", "vegetarian", 15,
    "2 Eier|100 g Champignons|1 Handvoll Babyspinat|1 Scheibe Vollkornbrot|1 TL Rapsöl|Pfeffer",
    "Pilze in Scheiben schneiden und im Öl anbraten. Spinat zugeben und zusammenfallen lassen.|Eier mit Pfeffer verquirlen, in die Pfanne geben und bei kleiner Hitze vollständig stocken lassen. Mit Brot servieren."),
  idea("karotten-overnight-oats", "Karotten-Overnight-Oats", "breakfast", "plant", 10,
    "50 g Haferflocken|150 ml ungesüßter Sojadrink|1 kleine Karotte|1 EL Rosinen|1 EL Kürbiskerne|½ TL Zimt",
    "Karotte fein raspeln und mit Haferflocken, Sojadrink, Rosinen und Zimt mischen.|Abgedeckt über Nacht im Kühlschrank ziehen lassen. Morgens mit Kürbiskernen bestreuen.", true),
  idea("quark-pfirsich-toast", "Quark-Pfirsich-Toast", "breakfast", "vegetarian", 8,
    "2 Scheiben Vollkornbrot|100 g Magerquark|1 Pfirsich|1 EL Mandelblättchen|1 Prise Zimt",
    "Brot toasten und Quark aufstreichen.|Pfirsich in Spalten schneiden, darauflegen und mit Mandeln und Zimt bestreuen."),
  idea("kichererbsen-fruehstueckspfanne", "Kichererbsen-Frühstückspfanne", "breakfast", "plant", 15,
    "140 g gegarte Kichererbsen, abgetropft|150 g Tomaten|1 Frühlingszwiebel|1 TL Olivenöl|½ TL Kreuzkümmel|1 Scheibe Bauernbrot",
    "Tomaten und Frühlingszwiebel klein schneiden und mit Kichererbsen, Öl und Kreuzkümmel einige Minuten braten.|Einen Teil der Kichererbsen mit der Gabel zerdrücken und mit Bauernbrot servieren."),
  idea("zitronen-haehnchen-bowl", "Zitronen-Hähnchen-Bowl", "lunch", "meat", 25,
    "150 g Hähnchenbrust|65 g Bulgur, trocken|100 g Gurke|100 g Tomaten|1 EL Naturjoghurt|1 TL Olivenöl|½ Zitrone|Pfeffer",
    "Bulgur nach Packungsangabe garen. Hähnchen in Streifen schneiden, pfeffern und im Öl vollständig durchgaren.|Gurke und Tomaten schneiden. Joghurt mit Zitronensaft verrühren und alles in einer Schale anrichten."),
  idea("lachs-kartoffel-blech", "Lachs-Kartoffel-Blech", "dinner", "fish", 40,
    "140 g Lachsfilet|250 g Kartoffeln|160 g grüne Bohnen|1 TL Olivenöl|½ Zitrone|Dill",
    "Kartoffeln in Spalten schneiden, mit Öl vermengen und bei 200 °C Ober-/Unterhitze etwa 20 Minuten vorbacken.|Lachs danebenlegen und vollständig garen. Bohnen separat in Wasser gar kochen. Mit Zitrone und Dill servieren."),
  idea("linsen-tomaten-pasta", "Linsen-Tomaten-Pasta", "lunch", "plant", 30,
    "75 g Vollkornnudeln, trocken|50 g rote Linsen, trocken|200 g gehackte Tomaten|½ Zwiebel|1 TL Olivenöl|Oregano",
    "Zwiebel im Öl anschwitzen, Tomaten und abgespülte Linsen zugeben. Mit etwas Wasser auffüllen und köcheln lassen, bis die Linsen weich sind.|Nudeln separat garen, mit der Sauce mischen und mit Oregano würzen."),
  idea("tofu-orangen-reis", "Tofu-Orangen-Reis", "lunch", "plant", 25,
    "140 g Naturtofu|65 g Basmatireis, trocken|120 g Brokkoli|1 kleine Orange|1 EL Sojasauce|1 TL Rapsöl",
    "Reis nach Packungsangabe garen. Tofu würfeln und im Öl braten, Brokkoliröschen mit etwas Wasser dazugeben und bissfest garen.|Orange auspressen, den Saft mit Sojasauce zur Pfanne geben und kurz einkochen. Mit Reis servieren."),
  idea("thunfisch-bohnen-salat", "Thunfisch-Bohnen-Salat", "lunch", "fish", 12,
    "100 g Thunfisch im eigenen Saft, abgetropft|140 g weiße Bohnen, abgetropft|100 g Paprika|½ rote Zwiebel|1 TL Olivenöl|½ Zitrone|Petersilie",
    "Bohnen abspülen, Paprika und Zwiebel fein schneiden, Thunfisch zerteilen.|Mit Zitronensaft, Öl und gehackter Petersilie vermengen."),
  idea("halloumi-couscous-gurke", "Halloumi-Couscous mit Gurke", "lunch", "vegetarian", 18,
    "90 g Halloumi mit mikrobiellem Lab|65 g Couscous, trocken|120 g Gurke|1 kleine Paprika|½ Zitrone|Minze",
    "Couscous nach Packungsangabe quellen lassen. Halloumi in Scheiben schneiden und in einer beschichteten Pfanne auf beiden Seiten anbraten.|Gurke und Paprika würfeln und mit Couscous, Minze und Zitronensaft mischen. Halloumi darauflegen."),
  idea("kichererbsen-paprika-wrap", "Kichererbsen-Paprika-Wrap", "lunch", "plant", 15,
    "1 großer pflanzlicher Vollkornwrap|130 g gegarte Kichererbsen, abgetropft|2 EL Hummus|½ rote Paprika|1 Handvoll Romana|½ Zitrone|Paprikapulver",
    "Kichererbsen mit Zitronensaft und Paprikapulver grob zerdrücken. Paprika und Salat in Streifen schneiden.|Wrap erwärmen, Hummus aufstreichen, alles einrollen."),
  idea("rind-paprika-kartoffel", "Rind-Paprika-Kartoffel-Pfanne", "dinner", "meat", 30,
    "125 g Rinderhack|220 g Kartoffeln|1 rote Paprika|½ Zwiebel|1 TL Rapsöl|1 TL Tomatenmark|Petersilie",
    "Kartoffeln klein würfeln und in Wasser vorgaren, dann abgießen. Paprika und Zwiebel schneiden.|Hack im Öl vollständig durchbraten. Gemüse, Tomatenmark und Kartoffeln zugeben und gemeinsam fertig braten. Petersilie darübergeben."),
  idea("suesskartoffel-bohnen-joghurt", "Süßkartoffel mit Limettenbohnen", "dinner", "vegetarian", 40,
    "1 mittelgroße Süßkartoffel|140 g schwarze Bohnen, abgetropft|2 EL Naturjoghurt|½ Limette|1 TL Olivenöl|½ TL Kreuzkümmel",
    "Süßkartoffel halbieren, mit Öl bestreichen und bei 210 °C Ober-/Unterhitze backen, bis sie weich ist.|Bohnen mit einem Spritzer Wasser und Kreuzkümmel erwärmen. Mit Limettensaft und Joghurt auf der Kartoffel anrichten."),
  idea("erdnuss-soba-edamame", "Erdnuss-Soba mit Edamame", "lunch", "plant", 20,
    "75 g Soba-Nudeln, trocken|100 g TK-Edamame ohne Schote|1 Karotte|1 EL Erdnussmus|1 EL Sojasauce|½ Limette",
    "Nudeln und Edamame nach Packungsanleitung garen, Karotte in feine Streifen schneiden.|Erdnussmus, Sojasauce, Limettensaft und etwas warmes Wasser zu einer Sauce rühren. Mit Nudeln und Gemüse mischen."),
  idea("fisch-paprika-pfanne", "Kabeljau-Pfanne mit Paprika", "dinner", "fish", 40,
    "150 g Kabeljaufilet|70 g Naturreis, trocken|1 gelbe Paprika|160 g gehackte Tomaten|1 TL Olivenöl|½ TL geräuchertes Paprikapulver",
    "Reis nach Packungsanleitung garen. Paprika im Öl anbraten, Tomaten und Paprikapulver zugeben und köcheln lassen.|Kabeljau in die Sauce legen und abgedeckt vollständig garen. Reis daneben anrichten."),
  idea("puten-zucchini-orzo", "Puten-Zucchini-Orzo", "dinner", "meat", 25,
    "140 g Putenbrust|70 g Orzo, trocken|1 kleine Zucchini|120 g gehackte Tomaten|1 TL Olivenöl|Basilikum",
    "Orzo nach Packungsangabe garen. Pute würfeln und im Öl vollständig durchbraten.|Zucchini würfeln und mitbraten. Tomaten und abgetropften Orzo unterheben, kurz erhitzen und Basilikum zugeben."),
  idea("erbsen-minze-risotto", "Erbsen-Minz-Risotto", "dinner", "plant", 30,
    "75 g Risottoreis, trocken|120 g TK-Erbsen|½ Zwiebel|300 ml Gemüsebrühe, nach Bedarf etwas mehr|1 TL Olivenöl|Minze|½ Zitrone",
    "Zwiebel im Öl anschwitzen und Reis kurz mitrühren. Heiße Brühe portionsweise zugeben und regelmäßig umrühren, bis der Reis gar ist.|Erbsen am Ende mitgaren. Mit gehackter Minze und Zitronensaft abschmecken."),
  idea("miso-linsen-gemuese-bowl", "Miso-Linsen-Bowl", "lunch", "plant", 25,
    "150 g gegarte braune Linsen|150 g Blumenkohl|1 Karotte|50 g Bulgur, trocken|2 TL helle Misopaste|1 TL Rapsöl|½ Zitrone",
    "Bulgur garen. Blumenkohl und Karotte klein schneiden und im Öl anbraten, bis sie weich werden.|Linsen erwärmen, Misopaste mit Zitronensaft und warmem Wasser aufrühren. Über Gemüse, Bulgur und Linsen geben."),
  idea("weisse-bohnen-tomatensuppe", "Weiße Bohnen-Tomatensuppe", "dinner", "plant", 20,
    "160 g weiße Bohnen, abgetropft|220 g gehackte Tomaten|150 ml Gemüsebrühe|½ Zwiebel|1 TL Olivenöl|Basilikum|1 Scheibe Vollkornbrot",
    "Zwiebel im Öl anschwitzen, Tomaten, Bohnen und Brühe zugeben und etwa 12 Minuten köcheln lassen.|Einen Teil der Suppe pürieren, wieder einrühren und mit Basilikum und Brot servieren."),
  idea("brokkoli-kartoffel-gratin", "Brokkoli-Kartoffel-Gratin", "dinner", "vegetarian", 45,
    "230 g Kartoffeln|160 g Brokkoli|120 ml Milch|30 g geriebener Gouda mit mikrobiellem Lab|1 TL Speisestärke|Muskat",
    "Kartoffeln in dünne Scheiben schneiden und einige Minuten vorkochen. Kleine Brokkoliröschen kurz mitgaren.|Milch, Stärke und Muskat verrühren, mit Gemüse in eine Form geben, Gouda daraufstreuen und bei 200 °C Ober-/Unterhitze goldbraun backen."),
  idea("lachs-gurken-reis", "Lachs-Gurken-Reisschale", "lunch", "fish", 25,
    "140 g Lachsfilet|65 g Basmatireis, trocken|100 g Gurke|1 TL Rapsöl|1 EL Sojasauce|½ Limette|1 TL Sesam",
    "Reis nach Packungsangabe garen. Lachs im Öl vollständig durchgaren und mit einer Gabel zerteilen.|Gurke schneiden, Sojasauce und Limettensaft mischen. Mit Reis und Lachs anrichten, Sesam darüberstreuen."),
  idea("tofu-kartoffel-curry", "Tofu-Kartoffel-Curry", "dinner", "plant", 30,
    "140 g Naturtofu|220 g Kartoffeln|120 g Spinat|100 ml Kokosmilch|120 ml Gemüsebrühe|1 TL Rapsöl|1 TL Currypulver",
    "Kartoffeln und Tofu würfeln. Tofu und Currypulver kurz im Öl anbraten.|Kartoffeln, Kokosmilch und Brühe dazugeben und köcheln lassen, bis die Kartoffeln weich sind. Den Spinat am Ende mitgaren."),
  idea("apfel-joghurt-biss", "Apfel-Joghurt-Biss", "snack", "vegetarian", 5,
    "1 Apfel|120 g Naturjoghurt|1 EL Kürbiskerne|1 Prise Zimt",
    "Apfel in Spalten schneiden und mit Zimt bestäuben.|Joghurt und Kürbiskerne als Dip dazu servieren."),
  idea("rote-bete-bohnen-dip", "Rote-Bete-Bohnen-Dip", "snack", "plant", 8,
    "100 g weiße Bohnen, abgetropft|70 g gegarte Rote Bete|1 TL Olivenöl|½ Zitrone|1 Karotte|1 Prise Salz",
    "Bohnen, Rote Bete, Zitronensaft, Öl und Salz mit einem Stabmixer cremig pürieren.|Karotte in Sticks schneiden und dazu servieren."),
  idea("banane-kakao-shake", "Banane-Kakao-Shake", "snack", "plant", 5,
    "1 kleine Banane|200 ml ungesüßter Sojadrink|1 TL ungesüßter Kakao|1 EL Haferflocken",
    "Banane schälen und mit Sojadrink, Kakao und Haferflocken fein mixen.|Für eine kältere Variante ein paar Eiswürfel mitmixen."),
  idea("gurken-quark-brot", "Gurken-Quark-Brot", "snack", "vegetarian", 7,
    "1 dicke Scheibe Roggenbrot|100 g Kräuterquark|80 g Gurke|Pfeffer|1 TL gehackter Dill",
    "Brot mit Quark bestreichen und Gurke in dünne Scheiben schneiden.|Mit Gurke belegen und Pfeffer und Dill darübergeben."),
  idea("knusper-kichererbsen", "Knusprige Paprika-Kichererbsen", "snack", "plant", 30,
    "150 g gegarte Kichererbsen, abgetropft|1 TL Rapsöl|½ TL Paprikapulver|1 Prise Salz",
    "Kichererbsen gut trocknen, mit Öl mischen und auf einem Blech verteilen.|Bei 200 °C Ober-/Unterhitze etwa 20 bis 25 Minuten rösten, einmal wenden und danach mit Paprika und Salz würzen."),
  idea("dattel-hafer-happen", "Dattel-Hafer-Happen", "snack", "plant", 10,
    "3 weiche entsteinte Datteln|25 g Haferflocken|1 EL Mandelmus|1 TL ungesüßter Kakao",
    "Datteln fein hacken und mit Haferflocken, Mandelmus und Kakao verkneten.|Mit leicht angefeuchteten Händen kleine Kugeln formen."),
  idea("tomaten-bohnen-knusper", "Tomaten-Bohnen-Knäckebrot", "snack", "plant", 8,
    "2 Scheiben Vollkorn-Knäckebrot|100 g weiße Bohnen, abgetropft|6 Cherrytomaten|1 TL Olivenöl|1 TL Zitronensaft",
    "Bohnen mit Öl und Zitronensaft grob zerdrücken und auf das Knäckebrot streichen.|Tomaten halbieren und darüber verteilen."),
  idea("birne-zimt-quark", "Warme Zimtbirne mit Quark", "snack", "vegetarian", 10,
    "1 reife Birne|120 g Magerquark|1 EL gehackte Haselnüsse|½ TL Zimt|1 EL Wasser",
    "Birne würfeln und mit Wasser und Zimt in einer kleinen Pfanne einige Minuten weich dünsten.|Quark und Birne in einer Schale anrichten und Haselnüsse darüberstreuen."),
  idea("quinoa-aprikosen-brei", "Quinoa-Brei mit Aprikosen", "breakfast", "plant", 25,
    "50 g Quinoa, trocken|200 ml ungesüßter Sojadrink|2 Aprikosen|1 EL Mandeln|1 Prise Zimt",
    "Quinoa gründlich spülen und im Sojadrink bei kleiner Hitze weich garen.|Aprikosen entsteinen und würfeln. Mit Mandeln und Zimt auf den Brei geben."),
  idea("avocado-ei-roggenbrot", "Roggenbrot mit Avocado und Ei", "breakfast", "vegetarian", 12,
    "1 Scheibe Roggenbrot|½ Avocado|1 Ei|1 TL Zitronensaft|Pfeffer",
    "Ei hart kochen und abschrecken. Roggenbrot toasten und Avocado mit Zitronensaft zerdrücken.|Avocado aufstreichen, das geschälte Ei in Scheiben darauflegen und pfeffern."),
  idea("tomaten-eier-pfanne", "Tomaten-Eier-Pfanne mit Kreuzkümmel", "breakfast", "vegetarian", 20,
    "200 g gehackte Tomaten|½ rote Paprika|2 Eier|1 TL Olivenöl|½ TL Kreuzkümmel|1 Scheibe Vollkornbrot",
    "Paprika würfeln und in Öl anbraten. Tomaten und Kreuzkümmel dazugeben und etwas einkochen.|Zwei Mulden bilden, die Eier hineingeben und abgedeckt vollständig stocken lassen. Mit Brot servieren."),
  idea("hirse-blaubeer-schale", "Hirse-Schale mit Blaubeeren", "breakfast", "plant", 25,
    "50 g Hirse, trocken|200 ml ungesüßter Haferdrink|100 g Blaubeeren|1 EL Sonnenblumenkerne|1 Prise Zimt",
    "Hirse in einem Sieb abspülen und im Haferdrink bei kleiner Hitze weich garen.|Blaubeeren waschen und mit Kernen und Zimt auf der warmen Hirse anrichten."),
  idea("zucchini-feta-frittata", "Zucchini-Frittata mit Hirtenkäse", "breakfast", "vegetarian", 20,
    "2 Eier|120 g Zucchini|35 g Hirtenkäse mit mikrobiellem Lab|1 TL Rapsöl|1 Frühlingszwiebel",
    "Zucchini und Frühlingszwiebel klein schneiden und im Öl anbraten.|Verquirlte Eier und zerkrümelten Käse dazugeben und abgedeckt bei kleiner Hitze vollständig stocken lassen."),
  idea("kiwi-skyr-haferglas", "Kiwi-Skyr-Haferglas", "breakfast", "vegetarian", 6,
    "180 g Natur-Skyr|1 Kiwi|35 g Haferflocken|1 EL gehackte Mandeln",
    "Kiwi schälen und würfeln. Den Skyr mit den Haferflocken glatt rühren.|Skyr und Kiwi abwechselnd in ein Glas füllen und mit Mandeln bestreuen."),
  idea("pilz-hafer-herzhaft", "Herzhafter Haferbrei mit Pilzen", "breakfast", "plant", 16,
    "45 g Haferflocken|200 ml Gemüsebrühe|100 g Champignons|1 TL Rapsöl|1 Frühlingszwiebel|Petersilie",
    "Haferflocken in der Brühe unter Rühren cremig köcheln. Pilze putzen und in Scheiben schneiden.|Pilze und Frühlingszwiebel im Öl braten, auf dem Haferbrei anrichten und Petersilie darübergeben."),
  idea("mango-quark-crunch", "Mango-Quark mit gerösteten Haferflocken", "breakfast", "vegetarian", 10,
    "160 g Magerquark|100 g Mango|30 g Haferflocken|1 TL Limettensaft|1 EL Kürbiskerne",
    "Haferflocken und Kürbiskerne in einer trockenen Pfanne kurz anrösten und abkühlen lassen.|Mango würfeln, Quark mit Limettensaft glatt rühren und alles mit dem Hafer-Crunch anrichten."),
  idea("bulgur-taboule-kichererbsen", "Bulgur-Taboulé mit Kichererbsen", "lunch", "plant", 22,
    "65 g Bulgur, trocken|120 g gegarte Kichererbsen, abgetropft|100 g Gurke|100 g Tomaten|1 EL Petersilie|½ Zitrone|1 TL Olivenöl",
    "Bulgur nach Packung garen und etwas abkühlen lassen. Gurke und Tomaten klein würfeln.|Kichererbsen abspülen. Alles mit gehackter Petersilie, Zitronensaft und Öl vermengen."),
  idea("tuerkische-rote-linsensuppe", "Rote Linsensuppe mit Zitrone", "lunch", "plant", 28,
    "65 g rote Linsen, trocken|1 Karotte|½ Zwiebel|350 ml Gemüsebrühe|1 TL Tomatenmark|1 TL Olivenöl|½ Zitrone",
    "Karotte und Zwiebel würfeln, in Öl anschwitzen und das Tomatenmark kurz mitrösten.|Abgespülte Linsen und Brühe dazugeben und weich kochen. Teilweise pürieren und mit Zitrone abschmecken."),
  idea("hack-bohnen-reisschale", "Reisschale mit Rind und Kidneybohnen", "lunch", "meat", 25,
    "60 g Reis, trocken|100 g Rinderhack|100 g Kidneybohnen, abgetropft|100 g gehackte Tomaten|½ rote Paprika|1 TL Rapsöl",
    "Reis nach Packung garen. Rinderhack in Öl vollständig durchbraten.|Paprika würfeln und anbraten, Bohnen und Tomaten hinzufügen und gründlich erhitzen. Mit Reis servieren."),
  idea("ei-kartoffel-gurkensalat", "Kartoffel-Gurken-Salat mit Ei", "lunch", "vegetarian", 25,
    "230 g Kartoffeln|1 Ei|100 g Gurke|2 EL Naturjoghurt|1 TL Senf|Dill",
    "Kartoffeln kochen, abgießen und in Stücke schneiden. Ei hart kochen, schälen und vierteln.|Gurke dünn schneiden. Joghurt, Senf und Dill verrühren und mit Kartoffeln, Gurke und Ei anrichten."),
  idea("lachs-vollkorn-pasta-zitrone", "Zitronen-Vollkornpasta mit Lachs", "lunch", "fish", 25,
    "70 g Vollkornnudeln, trocken|125 g Lachsfilet|100 g TK-Erbsen|1 TL Olivenöl|½ Zitrone|Dill",
    "Nudeln und Erbsen nach Packungsangabe garen. Lachs in Öl vollständig durchgaren und mit einer Gabel zerteilen.|Mit Nudeln und Erbsen mischen und mit Zitronensaft und Dill abschmecken."),
  idea("gemuese-couscous-feta", "Paprika-Couscous mit Hirtenkäse", "lunch", "vegetarian", 18,
    "65 g Couscous, trocken|1 rote Paprika|100 g Gurke|45 g Hirtenkäse mit mikrobiellem Lab|1 TL Olivenöl|½ Zitrone",
    "Couscous nach Packungsangabe quellen lassen und mit einer Gabel auflockern.|Paprika und Gurke würfeln, Käse zerbröseln. Mit Zitronensaft und Öl unter den Couscous heben."),
  idea("reisnudel-salat-tofu", "Reisnudelsalat mit Tofu und Gurke", "lunch", "plant", 24,
    "65 g Reisnudeln, trocken|120 g Naturtofu|100 g Gurke|1 Karotte|1 TL Rapsöl|1 EL Sojasauce|½ Limette",
    "Reisnudeln garen und abgießen. Tofu würfeln und im Öl von allen Seiten anbraten.|Gurke und Karotte fein schneiden. Alles mit Sojasauce und Limettensaft zu einem Salat mischen."),
  idea("hummus-huhn-roggen-pita", "Vollkorn-Pita mit Hähnchen und Hummus", "lunch", "meat", 20,
    "1 Vollkorn-Pita|120 g Hähnchenbrust|2 EL Hummus|80 g Gurke|1 Handvoll Romana|1 TL Rapsöl",
    "Hähnchen in Streifen schneiden und im Öl vollständig durchgaren. Gurke und Salat schneiden.|Pita erwärmen, vorsichtig öffnen und mit Hummus, Gemüse und Hähnchen füllen."),
  idea("karotten-ingwer-suppe-tofu", "Karotten-Ingwer-Suppe mit Tofu", "dinner", "plant", 30,
    "220 g Karotten|100 g Kartoffeln|100 g Naturtofu|350 ml Gemüsebrühe|1 kleines Stück Ingwer|1 TL Rapsöl",
    "Karotten und Kartoffeln würfeln und mit Ingwer in Brühe weich kochen. Anschließend fein pürieren.|Tofu würfeln und in Öl braun anbraten. Als Einlage in die heiße Suppe geben."),
  idea("reis-gefuellte-paprika", "Gefüllte Paprika mit Reis und Bohnen", "dinner", "plant", 40,
    "1 große Paprika|55 g Reis, trocken|100 g schwarze Bohnen, abgetropft|100 g gehackte Tomaten|1 TL Olivenöl|Kreuzkümmel",
    "Reis garen und mit Bohnen, Tomaten und Kreuzkümmel vermengen. Paprika halbieren und entkernen.|Die Hälften mit Öl bepinseln, füllen und bei 190 °C Ober-/Unterhitze etwa 25 Minuten weich backen."),
  idea("ofenforelle-brokkoli", "Ofenforelle mit Brokkoli und Kartoffeln", "dinner", "fish", 38,
    "150 g Forellenfilet|200 g Kartoffeln|160 g Brokkoli|1 TL Olivenöl|½ Zitrone|Dill",
    "Kartoffeln in Spalten schneiden, mit Öl vermengen und bei 200 °C Ober-/Unterhitze vorbacken.|Forelle danebenlegen und vollständig garen. Brokkoli separat dämpfen und alles mit Zitrone und Dill servieren."),
  idea("spinat-ricotta-nudelauflauf", "Spinat-Ricotta-Nudelauflauf", "dinner", "vegetarian", 35,
    "70 g Nudeln, trocken|120 g TK-Blattspinat|70 g Ricotta mit mikrobiellem Lab|120 g gehackte Tomaten|1 TL Olivenöl|Muskat",
    "Nudeln vorgaren und abgießen. Spinat nach Packungsangabe zubereiten und abtropfen lassen.|Nudeln, Spinat, Ricotta, Tomaten und Muskat in eine geölte Form geben und bei 200 °C Ober-/Unterhitze etwa 15 Minuten überbacken."),
  idea("haehnchen-kichererbsen-tajine", "Hähnchen-Kichererbsen-Topf mit Aprikosen", "dinner", "meat", 32,
    "140 g Hähnchenbrust|100 g gegarte Kichererbsen, abgetropft|1 Karotte|25 g getrocknete Aprikosen|150 g gehackte Tomaten|1 TL Olivenöl|½ TL Kreuzkümmel",
    "Hähnchen klein schneiden und in Öl anbraten. Karotte und Aprikosen schneiden und mit den Tomaten zugeben.|Kichererbsen und Kreuzkümmel einrühren und zugedeckt köcheln lassen, bis Hähnchen und Gemüse vollständig gegart sind."),
  idea("pilz-polenta-bohnen", "Cremige Polenta mit Pilzen und weißen Bohnen", "dinner", "plant", 22,
    "60 g Polenta, trocken|250 ml Gemüsebrühe|140 g Champignons|100 g weiße Bohnen, abgetropft|1 TL Olivenöl|Thymian",
    "Polenta in heißer Brühe nach Packungsangabe unter Rühren garen.|Pilze in Öl kräftig anbraten und die Bohnen mit Thymian hinzufügen. Heiß auf der Polenta servieren."),
  idea("auberginen-tomaten-linsen", "Auberginen-Ragout mit braunen Linsen", "dinner", "plant", 32,
    "180 g Aubergine|140 g gegarte braune Linsen|200 g gehackte Tomaten|½ Zwiebel|1 TL Olivenöl|Oregano|1 Scheibe Vollkornbrot",
    "Aubergine und Zwiebel würfeln und in Öl anbraten. Tomaten dazugeben und köcheln lassen, bis die Aubergine weich ist.|Linsen und Oregano unterheben und erhitzen. Mit Brot servieren."),
  idea("kartoffel-omelett-spinat", "Kartoffel-Spinat-Tortilla", "dinner", "vegetarian", 28,
    "200 g Kartoffeln|2 Eier|60 g Blattspinat|½ Zwiebel|1 TL Rapsöl|Pfeffer",
    "Kartoffeln in dünne Scheiben schneiden und vorgaren. Mit Zwiebel und Spinat im Öl kurz braten.|Eier mit Pfeffer verquirlen und darübergeben. Abgedeckt bei geringer Hitze vollständig stocken lassen."),
  idea("paprika-hummus-sticks", "Paprika-Gurken-Sticks mit Zitronenhummus", "snack", "plant", 7,
    "½ rote Paprika|120 g Gurke|50 g Hummus|1 TL Zitronensaft|1 Prise Paprikapulver",
    "Paprika entkernen und zusammen mit der Gurke in Sticks schneiden.|Hummus mit Zitronensaft glatt rühren, Paprikapulver darüberstreuen und zum Gemüse reichen."),
  idea("heidelbeer-hafer-joghurt", "Heidelbeer-Joghurt mit Hafer-Crunch", "snack", "vegetarian", 8,
    "150 g Naturjoghurt|80 g Heidelbeeren|20 g Haferflocken|1 EL Sonnenblumenkerne",
    "Haferflocken und Kerne in einer trockenen Pfanne kurz rösten und auskühlen lassen.|Heidelbeeren waschen und mit Joghurt und Crunch in einer kleinen Schale anrichten."),
  idea("banane-erdnuss-knackbrot", "Bananen-Knäckebrot mit Erdnussmus", "snack", "plant", 5,
    "2 Scheiben Vollkorn-Knäckebrot|1 kleine Banane|1 EL Erdnussmus|1 Prise Zimt",
    "Knäckebrot dünn mit Erdnussmus bestreichen. Die Banane schälen und in dünne Scheiben schneiden.|Bananenscheiben auf das Brot legen und mit etwas Zimt bestreuen."),
  idea("edamame-limette", "Warme Edamame mit Limette", "snack", "plant", 12,
    "140 g TK-Edamame in Schoten|½ Limette|1 TL Sesam|1 Prise Salz",
    "Edamame nach Packungsangabe garen und gut abtropfen lassen.|Mit Limettensaft, Sesam und Salz mischen. Zum Essen die Bohnen aus den Schoten drücken."),
  idea("kaese-trauben-spiesse", "Trauben-Käse-Spieße mit Gurke", "snack", "vegetarian", 8,
    "80 g kernlose Trauben|40 g Gouda mit mikrobiellem Lab|80 g Gurke|1 Scheibe Vollkornbrot",
    "Trauben und Gurke waschen. Gurke und Käse in kleine Würfel schneiden.|Trauben, Käse und Gurke abwechselnd auf kurze Spieße stecken. Das Brot dazu servieren."),
  idea("reiscracker-avocado-tomate", "Reiswaffeln mit Avocado und Tomaten", "snack", "plant", 7,
    "2 Reiswaffeln|½ Avocado|6 Cherrytomaten|1 TL Limettensaft|Pfeffer",
    "Avocado mit Limettensaft und Pfeffer zerdrücken und auf die Reiswaffeln streichen.|Tomaten waschen, halbieren und kurz vor dem Essen darauf verteilen."),
  idea("pflaumen-joghurt-mandel", "Warme Pflaumen mit Mandeljoghurt", "snack", "vegetarian", 12,
    "2 reife Pflaumen|130 g Naturjoghurt|1 EL Mandelblättchen|1 Prise Zimt|1 EL Wasser",
    "Pflaumen entsteinen und mit Wasser und Zimt in einer kleinen Pfanne weich dünsten.|Joghurt in eine Schale geben und die Pflaumen mit den Mandelblättchen darauf verteilen."),
  idea("schnelle-bohnen-paprika-wraprolle", "Paprika-Bohnen-Röllchen", "snack", "plant", 10,
    "1 kleiner pflanzlicher Vollkornwrap|80 g gegarte weiße Bohnen, abgetropft|½ gelbe Paprika|1 TL Zitronensaft|1 Handvoll Romana",
    "Bohnen mit einer Gabel zerdrücken und mit Zitronensaft verrühren. Paprika und Salat fein schneiden.|Bohnenmus auf den Wrap streichen, Gemüse daraufgeben, eng aufrollen und in Stücke schneiden."),
  ...everydayMealIdeas,
];

const newRecipeIds = new Set(everydayMealIdeas.map(({id}) => id));
const labels = [...mealCategories, ...mealStyles];
const label = (id) => labels.find(([key]) => key === id)?.[1] ?? "";
const normalize = (value) => String(value ?? "")
  .toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss").normalize("NFD").replace(/\p{M}/gu, "")
  .replace(/[^a-z0-9]+/g, " ").trim();
const searchForms = (value) => [normalize(value), normalize(String(value ?? "").replace(/ä/gi, "ae").replace(/ö/gi, "oe").replace(/ü/gi, "ue"))];
const searchable = new Map(mealIdeas.map((meal) => [meal.id,
  searchForms([meal.name, label(meal.style), label(meal.category), ...meal.ingredients, ...(meal.tags ?? [])].join(" ")).join(" ")]));
export const MEALS_PAGE_SIZE = 4;
export function findMealIdeas({ query = "", category = "all", style = "all", quick = false, maxMinutes, onlyNew = false } = {}) {
  const budget = [10, 20, 30].includes(maxMinutes) ? maxMinutes : quick ? 20 : null;
  const tokens = searchForms(String(query).slice(0, 100))[0].split(" ").filter(Boolean);
  const results = mealIdeas.filter((meal) =>
    (!onlyNew || newRecipeIds.has(meal.id))
    && (category === "all" || meal.category === category)
    && (style === "all" || meal.style === style || (style === "vegetarian" && meal.style === "plant"))
    && (budget === null || (!meal.overnight && meal.minutes <= budget))
    && tokens.every((token) => searchable.get(meal.id).includes(token)));
  if (category !== "all") return results;
  const groups = mealCategories.slice(1).map(([id]) => results.filter((recipe) => recipe.category === id));
  return Array.from({length: Math.max(...groups.map((group) => group.length))}, (_, index) =>
    groups.flatMap((group) => group[index] ? [group[index]] : [])).flat();
}

export function mealPage(meals, index = 0) {
  const pages = Math.max(1, Math.ceil(meals.length / MEALS_PAGE_SIZE));
  const safeIndex = Number.isSafeInteger(index) ? Math.min(Math.max(0, index), pages - 1) : 0;
  return { items: meals.slice(MEALS_PAGE_SIZE * safeIndex, MEALS_PAGE_SIZE * (safeIndex + 1)), index: safeIndex, pages };
}

const availableRecipeIds = new Set(mealIdeas.map(({id})=>id));
export function readMealFavorites(raw) {
  try {
    const data=JSON.parse(raw??"null");
    return Array.isArray(data)?[...new Set(data.filter(id=>typeof id==="string"&&availableRecipeIds.has(id)))]:[];
  } catch { return []; }
}
export function toggleMealFavorite(current,id) {
  if(!availableRecipeIds.has(id)) return current;
  return current.includes(id)?current.filter(value=>value!==id):[...current,id];
}
