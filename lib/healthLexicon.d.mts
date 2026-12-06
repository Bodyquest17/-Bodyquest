export type HealthCategory = "all" | "supplements" | "nutrition" | "fitness" | "recovery";
export type HealthEntry = { id: string; category: Exclude<HealthCategory, "all">; title: string; words: string; answer: string; tip: string; sources: { label:string; href:string }[] };
export const healthCategories: Readonly<Record<HealthCategory,string>>;
export const healthEntries: HealthEntry[];
export function findHealthEntries(text: string, category?: HealthCategory): HealthEntry[];
export function consultHealthLexicon(question: string): {mode:"urgent"|"care"|"match"|"unknown"; entries:HealthEntry[]};
