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
  other: "Sonstiges",
});
const groups = {"fruit": ["Banane", "Apfel", "Erdbeeren", "Blaubeeren"], "grain": ["Haferflocken", "Reis, gekocht", "Reis, trocken", "Nudeln, gekocht", "Nudeln, trocken", "Kartoffeln, gekocht", "Vollkornbrot", "Toastbrot"], "meat": ["Hähnchenbrust, gegart", "Putenbrust, gegart", "Rinderhack, 5 % Fett, roh"], "fish": ["Lachs, roh", "Thunfisch im eigenen Saft"], "dairy": ["Ei, ganz", "Eiklar", "Magerquark", "Skyr natur", "Griechischer Joghurt, 10 %", "Naturjoghurt, 1,5 %", "Milch, 1,5 %", "Mozzarella", "Gouda"], "veg": ["Brokkoli", "Tomate", "Gurke", "Karotte", "Avocado"], "legumes": ["Kidneybohnen, gekocht", "Kichererbsen, gekocht", "Tofu natur"], "fat": ["Mandeln", "Walnüsse", "Erdnussbutter", "Olivenöl", "Butter"], "other": ["Whey Protein Pulver (Richtwert)", "Honig", "Zucker"]};
const categoryByName = new Map(Object.entries(groups).flatMap(([category,names]) => names.map(name => [name,category])));
export const basicFoods = [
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
}));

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
const normalize = text => String(text).toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").normalize("NFD").replace(/\p{M}/gu,"").replace(/[^a-z0-9 ]/g," ");
const searchKey = text => normalize(text).replace(/([aou])e/g,"$1").trim();
const aliases = { meat:"fleisch gefluegel chicken beef", legumes:"legume huelsenfruechte bohne soya soja", veg:"gemuese", grain:"getreide kohlenhydrate", dairy:"milch eier eiweiss", fish:"fisch", fruit:"obst frucht" };

export function findBasicFoods(category, input) {
  const tokens = searchKey(input).split(/\s+/).filter(Boolean);
  return basicFoods.filter(item => (category === "all" || item.category === category) &&
    tokens.every(token => searchKey(item.name + " " + (aliases[item.category] || "")).includes(token)))
    .sort((a,b) => {
      if (tokens.length) return Number(searchKey(b.name).startsWith(tokens[0])) - Number(searchKey(a.name).startsWith(tokens[0]));
      const rank = food => featuredFoods.includes(food.name) ? featuredFoods.indexOf(food.name) : featuredFoods.length;
      return rank(a)-rank(b);
    });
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
