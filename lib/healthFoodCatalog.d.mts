export type FoodCategory = "all" | "meat" | "legumes" | "veg" | "fruit" | "fish" | "dairy" | "grain" | "fat" | "other";
export type Food = {name:string;kcal:number;protein:number;carbs:number;fat:number};
export type BasicFood = Food & {category:Exclude<FoodCategory,"all">;aliases?:string[];portionGrams?:number};
export const foodCategories: Readonly<Record<FoodCategory,string>>;
export const basicFoods: BasicFood[];
export function readFoodFavorites(raw: unknown): string[];
export function findBasicFoods(category: FoodCategory, input: string): BasicFood[];
export function parseFoodProducts(input: unknown): Food[];
