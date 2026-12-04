export const restPresets = Object.freeze([30, 60, 90, 120]);

export function remainingRest(deadline, now) {
  return Math.max(0, deadline - now);
}

export function formatRest(milliseconds) {
  const seconds = Math.ceil(Math.max(0, milliseconds) / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
