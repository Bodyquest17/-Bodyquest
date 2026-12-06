export const healthGroups = [
  {id:"overview",label:"Übersicht",hint:"Dein Tag",views:[["health-overview","Übersicht"]]},
  {id:"nutrition",label:"Ernährung",hint:"Essen, Rezepte & mehr",views:[["health-food","Essen"],["health-meals","Rezepte"],["health-calories","Kalorien"],["health-supplements","Supplements"]]},
  {id:"daily",label:"Alltag",hint:"Wasser, Schritte, Schlaf",views:[["health-water","Wasser"],["health-steps","Schritte"],["health-sleep","Schlaf"],["health-notes","Notizen"]]},
  {id:"knowledge",label:"Coach & Wissen",hint:"Fragen und Lexikon",views:[["health-coach","Coach"],["health-lexicon","Lexikon"]]},
];
const views=new Set(healthGroups.flatMap(group=>group.views.map(([id])=>id)));
const nested = {
  "health-workout-calories":"health-calories",
  "health-water-reminder":"health-water",
  "health-food-picker":"health-food",
  "health-barcode":"health-food",
  "health-food-category":"health-food",
  "health-food-search":"health-food",
  "health-meal-name":"health-food",
  "health-lex-question":"health-coach",
  "health-lex-search":"health-lexicon",
};
export function resolveHealthView(hash) {
  const view=String(hash || "").replace(/^#/,"");
  if (views.has(view)) return view;
  return Object.hasOwn(nested,view)?nested[view]:"health-overview";
}
export function healthGroupFor(view) {
  return healthGroups.find(group=>group.views.some(([id])=>id===view))??healthGroups[0];
}
