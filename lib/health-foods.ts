export type Food = { name: string; kcal: number; protein: number; carbs: number; fat: number; source?: "basic" | "open-food-facts"; code?: string };
export const FOOD_FIELDS = "code,product_name,brands,nutriments";
export function isFoodBarcode(value: string) { return /^(?:\d{8}|\d{12,14})$/.test(value); }

function nutrient(v: unknown, max: number) {
  const n = typeof v === "number" ? v : typeof v === "string" && /^\d+(?:\.\d+)?$/.test(v) ? Number(v) : NaN;
  return Number.isFinite(n) && n >= 0 && n <= max ? n : null;
}

export function asFood(p: unknown): Food | null {
  if (!p || typeof p !== "object") return null;
  const product = p as Record<string, unknown>;
  if (typeof product.product_name !== "string" || !product.product_name.trim() || !product.nutriments || typeof product.nutriments !== "object") return null;
  const n = product.nutriments as Record<string, unknown>;
  const kcal = nutrient(n["energy-kcal_100g"], 1000);
  const protein = nutrient(n.proteins_100g, 100);
  const carbs = nutrient(n.carbohydrates_100g, 100);
  const fat = nutrient(n.fat_100g, 100);
  if (kcal === null || protein === null || carbs === null || fat === null) return null;
  const code = typeof product.code === "string" && isFoodBarcode(product.code) ? product.code : undefined;
  const brand = typeof product.brands === "string" ? product.brands.trim() : "";
  return { name: (product.product_name.trim() + (brand ? " · " + brand : "")).slice(0, 120), kcal, protein, carbs, fat, source: "open-food-facts", code };
}
