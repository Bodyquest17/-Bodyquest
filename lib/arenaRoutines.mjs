export const arenaRoutines = [
  { id: "home-start", label: "Ganzkörper zu Hause", tag: "Ohne Geräte", description: "Beine, Brust und Rumpf für einen ruhigen Einstieg.", slugs: ["bodyweight-30","bodyweight-06","bodyweight-01","bodyweight-18"] },
  { id: "home-easy", label: "Ruhiger Wiedereinstieg", tag: "Ohne Geräte", description: "Leichte Bewegung mit Fokus auf Kontrolle, ohne Tempo-Vorgabe.", slugs: ["bodyweight-30","bodyweight-12","bodyweight-19"] },
  { id: "gym-upper", label: "Gym: Oberkörper", tag: "Geräte", description: "Brust und Rücken mit bestehenden Studioübungen.", slugs: ["gym-01","gym-07","gym-06"] },
  { id: "gym-lower", label: "Gym: Unterkörper", tag: "Geräte", description: "Beine, Gesäß und Waden mit bestehenden Studioübungen.", slugs: ["gym-20","gym-22","gym-27","gym-28"] },
];

export function routineExercises(routine,catalog) {
  const index = new Map(catalog.map(exercise=>[exercise.slug,exercise]));
  const known = [...new Set(routine.slugs)].map(slug=>index.get(slug));
  return known.every(Boolean) ? known : [];
}

export function mergeArenaExercises(selected, additions) {
  const slugs = new Set(selected.map(exercise=>exercise.slug));
  const result = [...selected];
  for (const exercise of additions) {
    if (!slugs.has(exercise.slug)) {
      result.push(exercise);
      slugs.add(exercise.slug);
    }
  }
  return result;
}
