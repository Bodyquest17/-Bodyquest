export type Quest28Choice = "movement" | "preparation" | "rest";
export type Quest28Record = { version: 1; start: string; entries: (Quest28Choice | null)[] };
export const quest28Phases: readonly { name: string; hint: string }[];
export const quest28Choices: Readonly<Record<Quest28Choice, string>>;
export function quest28StorageKey(owner: string): string;
export function normalizeQuest28(value: unknown): Quest28Record | null;
export function startQuest28(today: string): Quest28Record | null;
export function quest28View(record: Quest28Record, today: string): { index: number | null; week: number; ended: boolean; completed: number };
export function recordQuest28(record: Quest28Record, today: string, choice: Quest28Choice | null): Quest28Record;
