// Fixed, local assets. A recipe without a matching ID has no illustration.
const descriptions = Object.freeze({
  "rauchiger-tofu-toast": "Vollkorntoast mit rauchigem Tofu und halbierten Cherrytomaten",
  "pilz-spinat-omelett": "Omelett mit Champignons und Babyspinat, dazu eine Scheibe Vollkornbrot",
  "tofu-orangen-reis": "Basmatireis mit Tofuwürfeln und Brokkoli in Orangensoße",
  "thunfisch-bohnen-salat": "Thunfischsalat mit weißen Bohnen, Paprika und roten Zwiebeln",
  "rind-paprika-kartoffel": "Kartoffelpfanne mit Rinderhack, roter Paprika und Petersilie",
  "suesskartoffel-bohnen-joghurt": "Gebackene Süßkartoffelhälften mit schwarzen Limettenbohnen und Naturjoghurt",
  "banane-kakao-shake": "Cremiger Banane-Kakao-Shake im Glas",
  "gurken-quark-brot": "Roggenbrot mit Kräuterquark, Gurkenscheiben und Dill",
  "apfel-zimt-porridge": "Cremiges Apfel-Zimt-Porridge mit Walnüssen",
  "zitronen-haehnchen-bowl": "Bulgur-Bowl mit Hähnchenstreifen, Gurke, Tomaten und Zitronenjoghurt",
  "lachs-kartoffel-blech": "Ofenlachs mit Kartoffelspalten, grünen Bohnen und Dill",
  "apfel-joghurt-biss": "Apfelspalten mit Zimt und Joghurt-Kürbiskern-Dip",
  "skyr-beeren-schale": "Skyr mit frischen Beeren, Haferflocken und Sonnenblumenkernen",
  "bananen-hafer-pancakes": "Kleine Bananen-Hafer-Pancakes mit Naturjoghurt",
  "linsen-tomaten-pasta": "Vollkornnudeln in Tomatensoße mit roten Linsen und Oregano",
  "rote-bete-bohnen-dip": "Pürierter Rote-Bete-Bohnen-Dip mit Karottensticks",
  "birne-walnuss-skyr": "Skyr in einer Schale mit Birnenwürfeln, Walnüssen und Haferflocken",
  "couscous-zitrus-edamame": "Couscous-Salat mit grünen Edamame, Orangenwürfeln und Feldsalat",
  "sesam-tofu-rotkohl-nudeln": "Reisnudeln mit gebratenen Tofuwürfeln, Rotkohl und Sesam",
  "erdbeer-skyr-knusperglas": "Glas mit Schichten aus Skyr, Erdbeeren, Pistazien und Haferflocken",
  "kichererbsenpasta-spinat-zitrone": "Kichererbsenpasta mit Blattspinat und Kürbiskernen",
  "vollkornfladen-pilz-spinat": "Vollkorn-Fladenpizza mit Champignons, Spinat und Mozzarella",
  "ofenkuerbis-kichererbsen-tahini": "Geröstete Hokkaidowürfel mit Kichererbsen und Tahini",
  "pilz-graupen-topf": "Graupeneintopf mit Champignons, Lauch und Petersilie",
  "selbstgemachter-schoko-quark": "Schoko-Quark mit frischen Orangenstücken",
  "apfel-sellerie-kraeuterdip": "Apfel- und Selleriesticks mit weißem Kräuterdip",
  "mango-limetten-soja-creme": "Mangocreme mit Mangowürfeln und Kokosraspeln",
  "suesskartoffel-wedges-joghurt": "Ofengebackene Süßkartoffelspalten mit Rauchpaprika-Joghurt",
  "brot-huettenkaese-radieschen": "Roggenbrote mit Hüttenkäse, Radieschenscheiben und Schnittlauch",
  "weisse-bohnen-tomaten-stulle": "Sauerteigbrote mit weißem Bohnenmus und gerösteten Cherrytomaten",
  "linsenfusilli-brokkoli-zitronenquark": "Rote Linsenfusilli mit Brokkoli und cremigem Zitronenquark",
  "seitan-rotkohl-sandwich": "Vollkorn-Sandwich mit gebratenem Seitan, Rotkohl und Apfelscheiben",
  "kraeuter-kartoffeln-bohnen-blech": "Geröstete Kartoffelwürfel mit weißen Bohnen, Cherrytomaten und Rosmarin",
  "kabeljau-fenchel-blech": "Gebackenes Kabeljaufilet mit Fenchel und Kartoffelstücken",
  "paprika-ricotta-hafercracker": "Hafercracker mit Ricotta, gewürfelter gelber Paprika und Kresse",
  "gurkenboote-rote-linsen": "Aufgeschnittene Gurkenboote mit rotem Linsen-Tahini-Aufstrich",
});

export function getMealImage(id) {
  if (!Object.hasOwn(descriptions, id)) return null;
  return { src: `/meal-ideas/${id}-v1.webp`, alt: descriptions[id], width: 768, height: 576 };
}
