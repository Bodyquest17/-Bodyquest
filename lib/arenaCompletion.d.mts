type ExerciseCompletion = { slug: string; sets: number; weight_kg: number | null };
type Completion = Readonly<{ p_idempotency: string; p_exercises: readonly Readonly<ExerciseCompletion>[] }>;
export function createArenaCompletionController(makeId?: () => string): {
  begin(exercises: readonly ExerciseCompletion[]): Completion | null;
  settle(id: string, success: boolean): boolean;
  discard(): boolean;
  openNext(): boolean;
};
