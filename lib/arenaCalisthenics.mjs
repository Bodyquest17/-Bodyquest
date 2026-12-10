/** Existing exercise IDs suitable for a Calisthenics view, not new workout or XP IDs. */
export const arenaCalisthenicsSlugs = Object.freeze([
  // Pressing progressions and shoulder-blade control.
  "bodyweight-01", "bodyweight-02", "kneeling-scapula-press", "knee-push-up",
  "bodyweight-03", "bodyweight-04", "bodyweight-05",
  // Back and shoulder control. The two band entries are equipment-based accessories,
  // not substitutes labeled as bodyweight pull-ups or body rows.
  "bodyweight-26", "bodyweight-25", "seated-band-row", "standing-band-pull-apart",
  // Controlled bilateral and unilateral lower-body strength.
  "bodyweight-06", "bodyweight-07", "bodyweight-08", "bodyweight-10", "bodyweight-11",
  "bodyweight-12", "bodyweight-13", "bodyweight-23", "bodyweight-24", "hamstring-slider",
  // Floor-based trunk control, holds and locomotion.
  "bodyweight-19", "bodyweight-18", "bodyweight-16", "bodyweight-17",
  "bodyweight-20", "bodyweight-28", "bodyweight-27",
  // Fixed-bar progressions (only shown with an explicit equipment requirement).
  "calisthenics-foot-supported-hang",
  "calisthenics-scapular-pull",
  "calisthenics-low-bar-row",
  "calisthenics-pull-up",
  "calisthenics-foot-supported-parallel-hold",
  "calisthenics-parallel-bar-dip",
  "calisthenics-hanging-knee-raise",
  "calisthenics-tuck-support",
  "calisthenics-plank-walkup",
  "calisthenics-feet-elevated-pushup",
  "calisthenics-high-ring-pushup",
  "calisthenics-pullup-negative-step",
  "calisthenics-foot-assisted-pullup",
  "calisthenics-tuck-l-hang",
  "calisthenics-underhand-chin-up",
  "calisthenics-offset-pushup",
]);

const slugSet = new Set(arenaCalisthenicsSlugs);

export function isArenaCalisthenicsExercise(slug) {
  return typeof slug === "string" && slugSet.has(slug);
}
