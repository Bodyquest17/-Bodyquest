export const restPresets = Object.freeze([30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180]);

export function remainingRest(deadline, now) {
  return Math.max(0, deadline - now);
}

export function formatRest(milliseconds) {
  const seconds = Math.ceil(Math.max(0, milliseconds) / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function initialRestTimer(preset = 60) {
  return { preset, left: preset * 1000, deadline: null };
}

export function sanitizeRestTimer(value, now = Date.now()) {
  if (!value || !restPresets.includes(value.preset) || !Number.isInteger(value.left) ||
      value.left < 0 || value.left > value.preset * 1000) return null;
  const { preset, left, deadline } = value;
  if (deadline === null) return { preset, left, deadline };
  if (!Number.isSafeInteger(deadline) || deadline < 0 || !left || deadline - now > left) return null;
  return { preset, left, deadline };
}

export function restTimerLeft(timer, now) {
  return timer.deadline === null ? timer.left : Math.min(timer.left, remainingRest(timer.deadline, now));
}

export function toggleRestTimer(timer, now) {
  const left = restTimerLeft(timer, now);
  if (timer.deadline !== null && left > 0) return { ...timer, left, deadline: null };
  const countdown = left || timer.preset * 1000;
  return { ...timer, left: countdown, deadline: now + countdown };
}
