type Nutrients = { kcal: number; protein: number; carbs: number; fat: number };
export function computeHealthPortion(food: Nutrients | null, entered: string): (Nutrients & { grams: number }) | null;
export function scaleFoodReferenceValue(per100g: number | null | undefined, grams: number | undefined): number | null;
