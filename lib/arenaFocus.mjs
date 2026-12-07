// Browse-only cross-listings. IDs and their original category remain canonical.
// A stretch earns this label for its intentional gentle lengthening, not merely
// for moving a joint or being in a cool-down. Functional covers daily patterns
// (standing, lifting, stepping, carrying) and controlled trunk stability.
const stretchGuides = new Set([
  "wall-calf", "arm-reach", "quad-stretch-standing", "half-kneeling-hip-flexor", "supine-hamstring",
  "recovery-glute", "recovery-child-pose-reach", "recovery-cross-body-shoulder", "recovery-seated-hamstring-hinge",
  "recovery-palm-up-forearm", "recovery-seated-triceps-overhead", "recovery-side-lying-quad", "recovery-seated-butterfly",
  "recovery-wall-calf-bent-knee", "recovery-palm-down-forearm", "recovery-seated-figure-four", "recovery-kneeling-lat-chair",
  "recovery-biceps-wall-low-reach", "recovery-supported-front-shin", "recovery-standing-hip-flexor-supported",
]);
const functionalGuides = new Set([
  "chair-stand", "balance-single", "mini-squat", "hip-hinge-wall", "stairs", "tandem-walk",
  "single-suitcase-carry", "kettlebell-floor-lift", "low-impact-box-step", "cardio-lateral-step-over-platform",
  "cable-low-high-chop", "home-plank-shoulder-tap", "home-lateral-step-down", "home-supported-single-leg-hinge",
]);
const functionalWorkouts = new Set([
  "bodyweight-01", "bodyweight-02", "bodyweight-06", "bodyweight-08", "bodyweight-10", "bodyweight-18",
  "bodyweight-19", "bodyweight-23", "bodyweight-27", "gym-24", "gym-26", "gym-30",
]);
export const isArenaFocus = category => category === "stretching" || category === "functional";
export function isArenaFocusGuide(category, slug) {
  return category === "stretching" ? stretchGuides.has(slug) : category === "functional" ? functionalGuides.has(slug) : false;
}
export function isArenaFocusWorkout(category, slug) {
  return category === "functional" && functionalWorkouts.has(slug);
}
