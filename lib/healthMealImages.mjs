// Fixed, local assets. A recipe without a matching ID has no illustration.
const descriptions = Object.freeze({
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
});

export function getMealImage(id) {
  if (!Object.hasOwn(descriptions, id)) return null;
  return { src: `/meal-ideas/${id}-v1.webp`, alt: descriptions[id], width: 768, height: 576 };
}
