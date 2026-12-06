const egetuerk = "https://www.egetuerk.de/produkt/";
const sucuk = (variant, aliases, carbs, slug) => ({
  name: "Sucuk, " + variant + " (Egetürk)", category: "meat", searchAliases: ["türkische Knoblauchwurst", "Rinderknoblauchwurst"],
  kcal: 399, protein: 18, carbs, fat: 34.7, aliases,
  source: { kind: "label", href: egetuerk + slug + "/", label: "Egetürk · Nährwertangaben" },
});

export const labelFoods = [
  sucuk("Egemen", ["Egetuerk Egemen", "Egemen Parmak"], 3.8, "egemen-parmak-sucuk"),
  sucuk("Egetat in Scheiben", ["Egetürk Egetat", "Egetat Dilim", "Sucuk Scheiben"], 1, "egetat-dilim-sucuk"),
  sucuk("Sırma", ["Egetürk Sirma", "Sirma Parmak", "Sucuk Sirma"], 3.8, "sirma-parmak-sucuk"),
];
