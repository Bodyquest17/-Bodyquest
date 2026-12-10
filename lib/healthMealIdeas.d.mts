export type MealCategory = "breakfast" | "lunch" | "dinner" | "snack";
export type MealStyle = "plant" | "vegetarian" | "fish" | "meat";
export type MealIdea = {
  id: string;
  name: string;
  category: MealCategory;
  style: MealStyle;
  minutes: number;
  overnight: boolean;
  ingredients: string[];
  steps: string[];
  tags?: string[];
};
export const mealCategories: [MealCategory | "all", string][];
export const mealStyles: [MealStyle | "all", string][];
export const mealIdeas: MealIdea[];
export const MEALS_PAGE_SIZE: number;
export function findMealIdeas(filters?: {
  query?: string;
  category?: MealCategory | "all";
  style?: MealStyle | "all";
  quick?: boolean;
  onlyNew?: boolean;
  maxMinutes?: 10 | 20 | 30;
}): MealIdea[];
export function mealPage(meals: MealIdea[], index?: number): { items: MealIdea[]; index: number; pages: number };
export function readMealFavorites(raw: string|null): string[];
export function toggleMealFavorite(current: string[], id: string): string[];
