export const DEFAULT_STEP_GOAL = 10000;
export const MAX_STEPS = 200000;

export function parseStepCount(input) {
  const clean = input.trim().replace(/[\u00A0\u202F]/g," ");
  if (!/^\d+$/.test(clean) && !/^\d{1,3}([., ])\d{3}(?:\1\d{3})*$/.test(clean)) return null;
  const count = Number(clean.replace(/[., ]/g,""));
  return Number.isInteger(count) && count >= 0 && count <= MAX_STEPS ? count : null;
}
