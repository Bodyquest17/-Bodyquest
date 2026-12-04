export const DASHBOARD_INTRO_LIMIT_MS = 4_000;
export const DASHBOARD_INTRO_FINISH_MS = 220;
export const DASHBOARD_INTRO_READY_MS = 220;

export const DASHBOARD_INTRO_TARGET_MS = 2_150;

export function dashboardWaitingProgress(elapsed: number) {
  return Math.min(92, Math.floor(Math.max(0, elapsed) * 100 / DASHBOARD_INTRO_TARGET_MS));
}

export function dashboardFinishingProgress(from: number, elapsed: number, duration = DASHBOARD_INTRO_FINISH_MS) {
  const part = Math.min(1, Math.max(0, elapsed / duration));
  return Math.min(100, Math.floor(from + (100 - from) * part));
}

// Runtime-only, consumed once when the public intro immediately opens the dashboard.
let homeHandoff = 0;
export function beginDashboardHandoff() { homeHandoff = Date.now(); }
export function consumeDashboardHandoff(now = Date.now()) {
  const age = now - homeHandoff;
  const recent = homeHandoff > 0 && age >= 0 && age < 3_000;
  homeHandoff = 0;
  return recent;
}
