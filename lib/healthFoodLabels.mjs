const egetuerk = "https://www.egetuerk.de/produkt/";
const sucuk = (variant, aliases, carbs, slug) => ({
  name: "Sucuk, " + variant + " (Egetürk)", category: "meat", searchAliases: ["türkische Knoblauchwurst", "Rinderknoblauchwurst"],
  kcal: 399, protein: 18, carbs, fat: 34.7, aliases,
  source: { kind: "label", href: egetuerk + slug + "/", label: "Egetürk · Nährwertangaben" },
});

// Values from exact German manufacturer/own-brand labels per 100 g.
// Portion weights are editable inputs, not nutrition recommendations.
const packaged = (name, category, kcal, protein, carbs, fat, portionGrams, aliases, maker, href) => ({
  name, category, kcal, protein, carbs, fat, portionGrams, aliases,
  source: { kind: "label", href, label: maker + " · Nährwertangaben" },
});

export const labelFoods = [
  sucuk("Egemen", ["Egetuerk Egemen", "Egemen Parmak"], 3.8, "egemen-parmak-sucuk"),
  sucuk("Egetat in Scheiben", ["Egetürk Egetat", "Egetat Dilim", "Sucuk Scheiben"], 1, "egetat-dilim-sucuk"),
  sucuk("Sırma", ["Egetürk Sirma", "Sirma Parmak", "Sucuk Sirma"], 3.8, "sirma-parmak-sucuk"),
  packaged("High Protein Pudding Vanille (Ehrmann)", "dairy", 76, 10, 5.5, 1.5, 200,
    ["Proteinpudding", "Vanille Proteinpudding", "Proteinpudding Vanille", "Eiweißpudding Vanille", "Ehrmann Vanilla Pudding"],
    "Ehrmann", "https://www.ehrmann.de/produkte/high-protein/sorten/pudding-dessert-pudding-vanilla-im-becher-200-g"),
  packaged("High Protein Pudding Schoko, vegan (Ehrmann)", "legumes", 75, 10, 2.5, 2.5, 200,
    ["Proteinpudding Soja Schoko", "veganer Proteinpudding", "Proteinpudding Schoko vegan", "Ehrmann High Protein Chocolate Flavour"],
    "Ehrmann", "https://www.ehrmann.de/high-protein-chocolate-flavour/"),
  packaged("High Protein Skyr Vanille (Ehrmann)", "dairy", 43, 8.1, 4, 0.1, 150,
    ["Skyr Vanille", "Vanille Skyr", "Ehrmann Vanilla Skyr"],
    "Ehrmann", "https://www.ehrmann.de/high-protein-vanilla-skyr/"),
  packaged("Fusilli aus roten Linsen, trocken (dmBio)", "grain", 334, 26, 50, 1.7, 75,
    ["Linsennudeln", "Linsen Nudeln trocken", "Rote Linsen Pasta", "Rote Linsennudeln trocken", "Linsenfusilli"],
    "dmBio", "https://www.dm.de/p/d/1517830/dmbio-nudeln-fusilli-aus-roten-linsen"),
  packaged("Fusilli aus Kichererbsen, trocken (dmBio)", "grain", 357, 22, 51, 5.5, 75,
    ["Kichererbsenpasta", "Kichererbsennudeln", "Kichererbsen Pasta trocken", "Kichererbsenfusilli"],
    "dmBio", "https://www.dm.de/p/d/1517827/dmbio-nudeln-fusilli-aus-kichererbsen"),
  packaged("Vollkornnudeln aus Dinkel, trocken (dmBio)", "grain", 344, 13, 62, 2.4, 75,
    ["Dinkelvollkornnudeln", "Dinkelpasta Vollkorn", "Dinkel Vollkornnudeln trocken", "Dinkellocken"],
    "dmBio", "https://www.dm.de/p/d/1445885/dmbio-nudeln-locken-aus-dinkel-vollkorn"),
  packaged("Schwarze Bohnen, gekocht, Konserve (Davert)", "legumes", 122, 7.9, 17, 0.7, 120,
    ["schwarze Bohnen Dose", "schwarze Bohnen gekocht", "schwarze Dosenbohnen", "Black Beans Dose"],
    "Davert", "https://davert.de/collections/hulsenfruchte/products/schwarze-bohnen-400g"),
  packaged("Schwarze Bohnen, trocken (Davert)", "legumes", 306, 22, 39, 2.6, 65,
    ["schwarze Bohnen roh", "schwarze Bohnen trocken", "schwarze Bohnen getrocknet", "Black Beans trocken"],
    "Davert", "https://www.davert.de/produkte/schwarze-bohnen-500g"),
];
