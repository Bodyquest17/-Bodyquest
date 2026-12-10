import { blsRows, blsCuratedCount } from "./healthFoodBlsData.mjs";
import { labelFoods } from "./healthFoodLabels.mjs";
export const foodCategories = Object.freeze({
  all: "Alle Lebensmittel",
  meat: "Fleisch",
  legumes: "Hülsenfrüchte & Tofu",
  veg: "Gemüse",
  fruit: "Obst",
  fish: "Fisch",
  dairy: "Milchprodukte & Eier",
  grain: "Getreide & Kartoffeln",
  fat: "Nüsse, Öle & Fette",
  dish: "Gerichte & Imbiss",
  drink: "Getränke",
  condiment: "Soßen & Würzmittel",
  other: "Sonstiges",
});
const groups = {"fruit": ["Banane", "Apfel", "Erdbeeren", "Blaubeeren"], "grain": ["Haferflocken", "Reis, gekocht", "Reis, trocken", "Nudeln, gekocht", "Nudeln, trocken", "Kartoffeln, gekocht", "Vollkornbrot", "Toastbrot"], "meat": ["Hähnchenbrust, gegart", "Putenbrust, gegart", "Rinderhack, 5 % Fett, roh"], "fish": ["Lachs, roh", "Thunfisch im eigenen Saft"], "dairy": ["Ei, ganz", "Eiklar", "Magerquark", "Skyr natur", "Griechischer Joghurt, 10 %", "Naturjoghurt, 1,5 %", "Milch, 1,5 %", "Mozzarella", "Gouda"], "veg": ["Brokkoli", "Tomate", "Gurke", "Karotte", "Avocado"], "legumes": ["Kidneybohnen, gekocht", "Kichererbsen, gekocht", "Tofu natur"], "fat": ["Mandeln", "Walnüsse", "Erdnussbutter", "Olivenöl", "Butter"], "other": ["Whey Protein Pulver (Richtwert)", "Honig", "Zucker"]};
const categoryByName = new Map(Object.entries(groups).flatMap(([category,names]) => names.map(name => [name,category])));
// Rounded generic values per 100 g, not brand-specific nutrition labels.
// Portion weights are editable starting estimates for the selected food, not serving advice.
const extraFoods = [
  ["fish","Lachs, geräuchert",170,22,0,9,40,["Räucherlachs","Lachs Aufschnitt","smoked salmon"]],
  ["fish","Lachs, gegart",205,22,0,13,125,["Lachs gebraten","Lachsfilet gebacken","Ofenlachs","gegrillter Lachs"]],
  ["fish","Forelle, geräuchert",155,23,0,7,70,["Räucherforelle","Forellenfilet"]],
  ["fish","Kabeljau, gegart",90,20,0,1,125,["Dorsch","Kabeljaufilet gebraten"]],
  ["fish","Garnelen, gegart",99,24,0.2,0.3,100,["Shrimps","Prawns"]],
  ["fish","Makrele, geräuchert",300,22,0,24,75,["Räuchermakrele"]],
  ["fish","Fischstäbchen, gebacken",220,13,21,9,30,["Fischstaebchen","panierter Fisch"]],
  ["fish","Sardinen in Öl, abgetropft",208,25,0,12,65,["Sardinen Dose"]],
  ["fish","Seelachs, gegart",105,23,0,1,125,["Alaska Seelachs","Pollack"]],
  ["fish","Thunfisch in Öl, abgetropft",198,29,0,8,75,["Tonno","Thunfisch Dose Öl"]],
  ["grain","Vollkorntoast",250,10,42,4,25,["Vollkorn Toast","Toast Vollkorn","Saatentoast"]],
  ["grain","Buttertoast",268,8,48,5,25,["Toast weiß","Weißtoast","Sandwichtoast","Sandwichbrot"]],
  ["grain","Dinkeltoast",254,9,47,3.5,25,["Dinkel Toast","Dinkelbrot Toast"]],
  ["grain","Weizenbrötchen",270,9,54,2,55,["Brötchen","Semmel","Schrippe","Weck"]],
  ["grain","Laugenbrezel",285,9,54,4,85,["Brezel","Brezn","Pretzel"]],
  ["grain","Fladenbrot",260,9,51,2,80,["Pide","Fladen","türkisches Brot"]],
  ["grain","Weizen-Wrap",305,8,52,7,65,["Tortilla","Dürüm","Wrap Teig"]],
  ["grain","Bulgur, gekocht",83,3,18.5,0.2,150,["Bulgur gegart"]],
  ["grain","Couscous, gekocht",112,3.8,23,0.2,150,["Kuskus"]],
  ["grain","Süßkartoffel, gegart",86,1.6,20,0.1,150,["Süsskartoffel","Batate","sweet potato"]],
  ["grain","Spätzle, gekocht",155,5.5,28,2.7,150,["Spaetzle","Eierspätzle"]],
  ["grain","Gnocchi, gekocht",145,4,29,1.4,150,["Kartoffelgnocchi"]],
  ["dairy","Frischkäse natur",240,5.5,4,22,15,["Frisch Käse","cream cheese","Doppelrahm Frischkäse","Frischkäse Aufstrich"]],
  ["dairy","Frischkäse, leicht",145,8,5,10,15,["Frischkäse light","fettreduzierter Frischkäse"]],
  ["dairy","Gouda in Scheiben",356,25,2.2,27,20,["Scheibenkäse","Käse Gouda","Goudascheibe"]],
  ["dairy","Cheddar",405,25,1.3,34,20,["Cheddarkäse","Cheddar Scheibenkäse"]],
  ["dairy","Emmentaler",380,28,0.5,29,20,["Schweizer Käse","Emmentaler Scheibe"]],
  ["dairy","Feta",265,14,4,22,40,["Schafskäse","Salzlakenkäse"]],
  ["dairy","Parmesan",400,33,1,29,10,["Parmigiano","Hartkäse gerieben"]],
  ["dairy","Körniger Frischkäse",98,12.5,3.4,4,100,["Hüttenkäse","Cottage Cheese","körniger Käse"]],
  ["dairy","Kefir natur",55,3.5,4.7,2.5,200,["Milchkefir","Trinkkefir"]],
  ["dairy","Ei, gekocht",155,13,1.1,11,55,["gekochtes Ei","Frühstücksei"]],
  ["meat","Putenbrust-Aufschnitt",105,21,1.5,2,25,["Putenschinken","Puten Aufschnitt"]],
  ["meat","Rindersteak, gegart",185,27,0,8,150,["Steak","Rumpsteak"]],
  ["meat","Hähnchenkeule, gegart",200,26,0,10,125,["Hähnchenschenkel","Hähnchenkeule Fleisch"]],
  ["meat","Rinderhack, gegart",217,26,0,12,100,["Hackfleisch gebraten","Rind Hack"]],
  ["meat","Kochschinken",115,20,1,3.5,25,["Schinken gekocht","Schinken Aufschnitt"]],
  ["meat","Salami",407,22,1,35,20,["Salami Aufschnitt"]],
  ["veg","Paprika, rot",31,1,6,0.3,100,["Gemüsepaprika","rote Paprika"]],
  ["veg","Blumenkohl",25,1.9,5,0.3,150,["Karfiol"]],
  ["veg","Spinat, gegart",23,3,3.8,0.3,120,["Blattspinat","Spinat gekocht"]],
  ["veg","Zucchini",17,1.2,3.1,0.3,150,["Courgette"]],
  ["veg","Champignons",22,3.1,3.3,0.3,100,["Pilze","Champignon"]],
  ["veg","Zwiebel",40,1.1,9.3,0.1,60,["Speisezwiebel"]],
  ["veg","Romana-Salat",17,1.2,3.3,0.3,50,["Römersalat","Romaine","Salatherzen"]],
  ["fruit","Birne",57,0.4,15,0.1,160,["Pear"]],
  ["fruit","Orange",47,0.9,12,0.1,130,["Apfelsine"]],
  ["fruit","Mango",60,0.8,15,0.4,140,["Mangostücke"]],
  ["fruit","Weintrauben",69,0.7,18,0.2,100,["Trauben","Tafeltrauben"]],
  ["fruit","Datteln, getrocknet",280,2.5,75,0.4,10,["Trockenfrüchte","Dattel"]],
  ["legumes","Linsen, gekocht",116,9,20,0.4,140,["Linsen gegart","braune Linsen"]],
  ["legumes","Weiße Bohnen, gekocht",127,8.5,23,0.5,130,["Cannellini","weisse bohne"]],
  ["legumes","Hummus",200,7,14,13,30,["Humus Aufstrich","Kichererbsen-Dip"]],
  ["legumes","Edamame, gekocht",121,12,9,5.2,100,["Sojabohnen","Edamame Kerne"]],
  ["legumes","Räuchertofu",170,19,3,9,100,["Tofu geräuchert","smoked tofu"]],
  ["fat","Cashewkerne",553,18,30,44,25,["Cashew","Cashewnuss"]],
  ["fat","Rapsöl",884,0,0,100,10,["Canola","Bratöl"]],
  ["fat","Mayonnaise",680,1,1,75,15,["Mayo","Sandwich Mayonnaise"]],
  ["fat","Oliven, grün",145,1,4,15,30,["grüne Oliven"]],
  ["other","Tomatensoße",45,1.5,7,1.2,100,["Tomatensauce","Pastasoße","Sugo"]],
  ["other","Orangensaft",45,0.7,10,0.2,200,["O-Saft","Orangensaft pur"]],
  ["other","Apfelsaft",46,0.1,11.3,0.1,200,["Apfelsaft pur"]],
  ["other","Zartbitterschokolade",570,7.5,44,42,20,["dunkle Schokolade","bitterschokolade"]],
  ["other","Passierte Tomaten",30,1.5,5,0.2,100,["Passata","Tomatenpüree"]],
  // Rounded BLS 4.0 reference foods; see docs/BODYQUEST-HEALTH-LEBENSMITTEL.md.
  ["grain","Quinoa, gekocht",104,3.5,16.9,1.8,150,["Quinoa","Quinoa gegart","weiße Quinoa gekocht"]],
  ["grain","Reisnudeln, gekocht",91,1.9,20.4,0.2,180,["Reisnudeln","Reisnudeln gegart","asiatische Reisnudeln"]],
  ["grain","Kartoffelpüree mit Milch",88,2.4,12.4,3.0,200,["Kartoffelpüree","Kartoffelbrei","Kartoffelstampf","Püree mit Milch"]],
  ["grain","Bratkartoffeln mit Zwiebeln",194,2.8,18.3,11.5,180,["Bratkartoffeln","Röstkartoffeln","gebratene Pellkartoffeln"]],
  ["grain","Pommes frites",239,3.4,31.1,10.7,150,["Pommes","Fritten","frittierte Pommes"]],
  ["grain","Ofenpommes",167,3.0,27.4,4.3,150,["Pommes aus dem Ofen","Ofen Pommes","Backofenpommes"]],
  ["meat","Rindergulasch mit Gemüse",100,8,7,4,220,["Rindergulasch","Gulasch vom Rind"]],
  ["meat","Rinderfrikadelle, gebraten",299,21.2,6.0,21.1,90,["Rinderbulette","Rindfleischküchle","Rinderklops"]],
  ["veg","Grüne Bohnen, gekocht",28,2.2,3.4,0.2,120,["Grüne Bohnen","Brechbohnen","Prinzessbohnen","grüne Gartenbohnen"]],
  ["veg","Grüne Erbsen, gekocht",87,5.6,12.0,0.5,100,["gekochte Erbsen","Gartenerbsen gegart"]],
  ["veg","Mais aus der Dose, abgetropft",79,2.7,10.8,1.9,80,["Dosenmais","Zuckermais Konserve","Maiskörner"]],
  ["veg","Porree, gekocht",26,2.0,3,0.2,120,["Lauch gekocht","Lauch gegart"]],
  ["veg","Erbsen-Mais-Gemüse, gedünstet",90,3.7,8.8,3.6,150,["Erbsen Mais Gemüse"]],
  ["veg","Frühlingszwiebel, roh",32,0.9,6.0,0.2,20,["Lauchzwiebel","Bundzwiebel","Fruehlingszwiebel"]],
  ["legumes","Falafel, frittiert",193,8.9,17,8,30,["Falafel","Kichererbsenbällchen","Falafel-Bällchen"]],
  ["fat","Tahin",595,18,0.7,56,15,["Tahini","Tahina","Sesammus","Sesampaste"]],
  ["fat","Pesto verde",542,6.7,0.7,56.5,20,["grünes Pesto","Basilikumpesto"]],
  ["other","Linsensuppe mit Gemüse",82,4.5,10,1.9,300,["Linsensuppe","Linsen-Gemüsesuppe"]],
  ["other","Chili con Carne, mit Rinderhack",158,9.9,9,7.9,300,["Chili con Carne","Chili mit Hackfleisch"]],
  ["other","Maultaschen mit Spinat, gegart",96,4.4,13,2.5,200,["Spinatmaultaschen","Maultaschen Spinat"]],
  ["other","Lasagne Bolognese",197,9.7,8.9,13.3,280,["Lasagne al forno","Hackfleischlasagne"]],
  ["other","Pizza Margherita",238,7.8,20,13.6,280,["Margherita","Tomaten-Mozzarella-Pizza"]],
  ["other","Kartoffelsalat mit Brühe",75,1.4,10.5,2.5,180,["Kartoffelsalat ohne Mayo","Kartoffelsalat Essig Öl"]],
  ["other","Grüne Bohnensuppe mit Kartoffeln",33,1.6,5.5,0.2,300,["Bohnen-Kartoffel-Suppe","grüne Bohnensuppe"]],
  ["other","Lahmacun, ohne Füllung",218,9.7,22,9.4,160,["türkische Pizza ungefüllt","Lahmacun pur"]],
].map(([category,name,kcal,protein,carbs,fat,portionGrams,aliases]) => ({
  category,name,kcal,protein,carbs,fat,portionGrams,aliases,
}));
const defaultLegacyPortions = {
  "Banane":120,"Apfel":150,"Erdbeeren":125,"Blaubeeren":100,"Haferflocken":50,
  "Reis, gekocht":150,"Reis, trocken":65,"Nudeln, gekocht":180,"Nudeln, trocken":80,
  "Kartoffeln, gekocht":180,"Vollkornbrot":50,"Toastbrot":25,
  "Hähnchenbrust, gegart":130,"Putenbrust, gegart":130,"Rinderhack, 5 % Fett, roh":125,
  "Lachs, roh":125,"Thunfisch im eigenen Saft":100,"Ei, ganz":55,"Eiklar":35,
  "Magerquark":150,"Skyr natur":150,"Griechischer Joghurt, 10 %":150,
  "Naturjoghurt, 1,5 %":150,"Milch, 1,5 %":200,"Whey Protein Pulver (Richtwert)":30,
  "Mandeln":25,"Walnüsse":25,"Erdnussbutter":15,"Olivenöl":10,"Butter":10,
  "Avocado":75,"Brokkoli":120,"Tomate":120,"Gurke":100,"Karotte":80,
  "Kidneybohnen, gekocht":130,"Kichererbsen, gekocht":130,"Tofu natur":100,
  "Mozzarella":60,"Gouda":20,"Honig":10,"Zucker":5,
};
const legacyFoods = [
  ["Banane",89,1.1,22.8,0.3],["Apfel",52,0.3,13.8,0.2],
  ["Erdbeeren",32,0.7,7.7,0.3],["Blaubeeren",57,0.7,14.5,0.3],
  ["Haferflocken",372,13.5,58.7,7],["Reis, gekocht",130,2.7,28.2,0.3],
  ["Reis, trocken",350,7,77,0.7],["Nudeln, gekocht",158,5.8,30.9,0.9],
  ["Nudeln, trocken",350,12,71,1.5],["Kartoffeln, gekocht",87,1.9,20.1,0.1],
  ["Vollkornbrot",230,8.5,41,3.5],["Toastbrot",265,9,49,3.2],
  ["Hähnchenbrust, gegart",165,31,0,3.6],["Putenbrust, gegart",135,29,0,1.6],
  ["Rinderhack, 5 % Fett, roh",137,21,0,5],["Lachs, roh",208,20,0,13],
  ["Thunfisch im eigenen Saft",116,26,0,1],["Ei, ganz",143,12.6,0.7,9.5],
  ["Eiklar",52,11,0.7,0.2],["Magerquark",67,12,4,0.2],
  ["Skyr natur",63,11,4,0.2],["Griechischer Joghurt, 10 %",133,5,3.8,10],
  ["Naturjoghurt, 1,5 %",47,3.5,4.7,1.5],["Milch, 1,5 %",47,3.4,4.9,1.5],
  ["Whey Protein Pulver (Richtwert)",390,78,8,6],["Mandeln",579,21,22,50],
  ["Walnüsse",654,15,14,65],["Erdnussbutter",588,25,20,50],
  ["Olivenöl",884,0,0,100],["Butter",717,0.9,0.1,81],
  ["Avocado",160,2,8.5,14.7],["Brokkoli",34,2.8,6.6,0.4],
  ["Tomate",18,0.9,3.9,0.2],["Gurke",15,0.7,3.6,0.1],
  ["Karotte",41,0.9,9.6,0.2],["Kidneybohnen, gekocht",127,8.7,22.8,0.5],
  ["Kichererbsen, gekocht",164,8.9,27.4,2.6],["Tofu natur",120,13,2,7],
  ["Mozzarella",280,22,2.2,21],["Gouda",356,25,2.2,27],
  ["Honig",304,0.3,82.4,0],["Zucker",400,0,100,0]
].map(([name,kcal,protein,carbs,fat]) => ({
  name,kcal,protein,carbs,fat,category:categoryByName.get(name) || "other",
  portionGrams:defaultLegacyPortions[name],
  ...(name === "Magerquark" ? { searchAliases: ["Magerquark natur", "Quark mager natur", "Speisequark Magerstufe natur"] } : {}),
}));
export const originalFoods = [...legacyFoods, ...extraFoods, ...labelFoods];
// Search-only terms tied to exact BLS rows. They do not change names, nutrients or favorites.
const referenceSearchAliases = {
  C660000: ["Haferdrink", "Hafermilch", "Hafer Milch ungesüßt"],
  C660200: ["Hafermilch angereichert", "Hafermilch Calcium"],
  C660300: ["Hafermilch gesüßt"],
  C650000: ["Reisdrink", "Reismilch", "Reismilch ungesüßt"],
  C650200: ["Reismilch angereichert", "Reismilch Calcium"],
  H800000: ["Mandeldrink", "Mandelmilch", "Mandelmilch ungesüßt"],
  H800100: ["Mandelmilch angereichert", "Mandelmilch Calcium"],
  H800200: ["Mandelmilch gesüßt"],
  H841100: ["Sojadrink", "Sojamilch", "Sojamilch ungesüßt"],
  H841400: ["Sojamilch angereichert", "Sojamilch Calcium"],
  H842400: ["Sojamilch gesüßt"],
  M2S8300: ["Ayran", "türkischer Joghurtdrink"],
  C236100: ["Dinkelflocken", "Dinkelflocken trocken"],
  C143000: ["Gerstenflocken", "Gerstenflocken trocken"],
  C143032: ["Gerstenflocken gekocht"],
  X476512: ["Tzatziki", "Zaziki", "Zatziki"],
  G620100: ["Möhre", "Möhren", "Möhren roh", "Mohrrübe roh"],
  G620132: ["Möhren gekocht", "Karotten gekocht"],
  X6A1010: ["Pellkartoffeln", "Pellkartoffeln gekocht", "Kartoffeln gekocht mit Schale"],
  X9A2100: ["Porridge Milch ohne Zucker", "Haferbrei mit Milch ungesüßt"],
  X9A2120: ["Porridge Wasser ohne Zucker", "Haferbrei mit Wasser ungesüßt"],
  H844000: ["Sojajoghurt natur", "Sojajoghurt ungesüßt", "Soja Joghurt ohne Zuckerzusatz"],
  G470100: ["Lauch roh", "Porree roh"],
  B6A2100: ["Roggen Vollkorn Knäckebrot", "Knäckebrot Roggenvollkorn"],
  C532700: ["Reiswaffeln ohne Salz"],
  C533100: ["Maiswaffeln mit Salz"],
  V486182: ["Putenbrust aus der Pfanne", "Putenbrust ohne Fett gebraten"],
  K420132: ["Süßkartoffeln gekocht"],
  G543100: ["Rote Paprika roh"],
};
export const foodDetailNutrients = [
  ["Ballaststoffe","g"],["Zucker","g"],["Gesättigte Fettsäuren","g"],["Kalium","mg"],
  ["Calcium","mg"],["Magnesium","mg"],["Eisen","mg"],["Zink","mg"],["Vitamin C","mg"],
];
const referenceFoods = blsRows.map(([code, category, name, kcal, protein, carbs, fat, details]) => ({
  category, name, kcal, protein, carbs, fat, details,
  searchAliases: referenceSearchAliases[code] ?? (category === "grain" && /roh$/.test(name) ? [name.replace(/roh$/, "trocken")] : []),
  source: { kind: "reference", label: "Max Rubner-Institut · BLS 4.0", href: "https://blsdb.de/download", code },
}));
// Reconcile clear equivalents without changing existing favorite names or default portions.
const mergedByCode = new Map([
  ["C119132", "Bulgur, gekocht"], ["C119232", "Couscous, gekocht"], ["C133000", "Haferflocken"],
]);
const mergedFoods = new Map(referenceFoods.filter(food => mergedByCode.has(food.source.code))
  .map(food => [mergedByCode.get(food.source.code), food]));
export const basicFoods = [
  ...originalFoods.map(food => {
    const reference = mergedFoods.get(food.name);
    if (!reference) return food;
    const { kcal, protein, carbs, fat, source, name, details } = reference;
    return { ...food, kcal, protein, carbs, fat, source, details, searchAliases: [name] };
  }),
  ...referenceFoods.filter(food => !mergedByCode.has(food.source.code)),
];

const catalogNames = new Set(basicFoods.map(food => food.name));

export function readFoodFavorites(raw) {
  if (typeof raw !== "string" || raw.length > 12000) return [];
  try {
    const saved = JSON.parse(raw);
    return Array.isArray(saved) ? [...new Set(saved.filter(name => catalogNames.has(name)))] : [];
  } catch {
    return [];
  }
}

const featuredFoods = ["Skyr natur","Haferflocken","Banane","Hähnchenbrust, gegart","Tofu natur","Reis, gekocht"];
const normalize = text => String(text).toLowerCase().replace(/ı/g,"i").replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").normalize("NFD").replace(/\p{M}/gu,"").replace(/[^a-z0-9 ]/g," ");
const searchKey = text => normalize(text).replace(/([aou])e/g,"$1")
  .replace(/\b(?:sujuk|sudschuk|soudjouk|sucuq)\b/g, "sucuk").replace(/\s+/g," ").trim();
const aliases = { meat:"fleisch gefluegel chicken beef", legumes:"legume huelsenfruechte bohne soya soja", veg:"gemuese", grain:"getreide kohlenhydrate", dairy:"milch eier eiweiss", fish:"fisch", fruit:"obst frucht" };

const originalNames = new Set(originalFoods.map(food => food.name));
const curatedNames = new Set(blsRows.slice(0, blsCuratedCount).map(row => row[2]));
const featuredRanks = new Map(featuredFoods.map((name, i) => [name, i]));
const searchable = basicFoods.map(food => ({
  food, name: searchKey(food.name), keys: searchKey([food.name, ...(food.aliases || []), ...(food.searchAliases || []), aliases[food.category] || ""].join(" ")),
  aliases: [...(food.aliases || []), ...(food.searchAliases || [])].map(searchKey), displayRank: featuredRanks.get(food.name) ?? featuredFoods.length,
}));
const collator = new Intl.Collator("de", { numeric: true });
const compareNames = (a,b) => Number(originalNames.has(b.food.name))-Number(originalNames.has(a.food.name))
    || Number(curatedNames.has(b.food.name))-Number(curatedNames.has(a.food.name)) || collator.compare(a.food.name,b.food.name);
const ranked = [...searchable].sort((a,b) => a.displayRank-b.displayRank || compareNames(a,b));
const foodBuckets = new Map(Object.keys(foodCategories).map(category=>[category,category==="all"?ranked:ranked.filter(item=>item.food.category===category)]));
export const foodCatalogCount = basicFoods.length;

export function findBasicFoods(category, input) {
  const query = searchKey(input).replace(/\s+/g," ");
  const tokens = query.split(" ").filter(Boolean);
  const score = item => item.name === query ? 4 : item.aliases.includes(query) ? 3 :
    item.name.startsWith(query) ? 2 : item.name.startsWith(tokens[0]) ? 1 : 0;
  const bucket=foodBuckets.get(category) ?? [];
  if (!tokens.length) return bucket.map(({food})=>food);
  return bucket.filter(({keys}) => tokens.every(token => keys.includes(token)))
    .sort((a,b) => score(b)-score(a)).map(({food}) => food);
}

const number = value => {
  if (typeof value !== "number" && (typeof value !== "string" || !value.trim() || !/^\d+(?:\.\d+)?$/.test(value.trim()))) return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
};
export function parseFoodProducts(products) {
  if (!Array.isArray(products)) return [];
  const unique = new Map();
  for (const product of products.slice(0,30)) {
    if (!product || typeof product.product_name !== "string" || !product.product_name.trim()) continue;
    const n = product.nutriments || {};
    const values = [n["energy-kcal_100g"],n["proteins_100g"],n["carbohydrates_100g"],n["fat_100g"]].map(number);
    if (values.some(value => value === null)) continue;
    const [kcal,protein,carbs,fat] = values;
    if (kcal > 1000 || protein > 100 || carbs > 100 || fat > 100) continue;
    const brand = typeof product.brands === "string" && product.brands.trim() ? " · " + product.brands.trim() : "";
    const name = (product.product_name.trim() + brand).slice(0,120);
    if (!unique.has(name.toLowerCase())) unique.set(name.toLowerCase(),{name,kcal,protein,carbs,fat});
  }
  return [...unique.values()];
}
