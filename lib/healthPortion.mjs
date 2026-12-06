const keys = ["kcal", "protein", "carbs", "fat"];

export function computeHealthPortion(food, entered) {
  const cleaned = entered.trim().replace(",", ".");
  if (!/^\d{1,4}(?:\.\d{1,3})?$/.test(cleaned) || !food) return null;
  const grams = Number(cleaned);
  if (grams < 1 || grams > 5000) return null;
  if (keys.some(key => !Number.isFinite(food[key]) || food[key] < 0)) return null;
  const values = Object.fromEntries(keys.map(key => [key, Math.round(food[key] * grams / 10) / 10]));
  return Object.values(values).every(Number.isFinite) ? { grams, ...values } : null;
}

// Both columns describe the same edible-weight reference, never a package claim.
export function scaleFoodReferenceValue(per100g, grams) {
  if (!Number.isFinite(per100g) || per100g < 0 || !Number.isFinite(grams) || grams < 1 || grams > 5000) return null;
  const value = per100g * (grams / 100);
  return Number.isFinite(value) ? value : null;
}
