export type ArenaFocus = "stretching" | "functional";
export function isArenaFocus(category: unknown): category is ArenaFocus;
export function isArenaFocusGuide(category: unknown, slug: unknown): boolean;
export function isArenaFocusWorkout(category: unknown, slug: unknown): boolean;
