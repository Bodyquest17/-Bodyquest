export const DASHBOARD_INTRO_LIMIT_MS = 4_000;
export const DASHBOARD_INTRO_FINISH_MS = 160;
export const DASHBOARD_INTRO_READY_MS = 55;

export function dashboardWaitingProgress(elapsed: number) {
  return Math.min(92, Math.floor(92 * (1 - Math.exp(-Math.max(0, elapsed) / 670))));
}

export function dashboardFinishingProgress(from: number, elapsed: number) {
  const part = Math.min(1, Math.max(0, elapsed / DASHBOARD_INTRO_FINISH_MS));
  return Math.min(100, Math.floor(from + (100 - from) * (1 - (1 - part) ** 2)));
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
