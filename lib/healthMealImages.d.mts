export type MealImage = { src: string; alt: string; width: number; height: number };
export function getMealImage(id: string): MealImage | null;
