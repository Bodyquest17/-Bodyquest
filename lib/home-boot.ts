export const HOME_AUTH_TIMEOUT_MS = 4_000;
export const HOME_FINISH_TARGET_MS = 410;
export const HOME_FINISH_MIN_MS = 100;
export const HOME_COUNT_STEP_MS = 40;
export const HOME_READY_HOLD_MS = 90;
export const HOME_NAV_TIMEOUT_MS = 2_500;

type HomeBootCallbacks = {
  onProgress: (progress: number) => void;
  onReveal: () => void;
  onDashboard: () => void;
};

export function pendingHomeProgress(elapsedMs: number): number {
  return Math.min(90, Math.floor(90 * (1 - Math.exp(-Math.max(0, elapsedMs) / 650))));
}

/**
 * The progress between 0 and 100 is an estimate while checking auth, not
 * network completion. A bounded fallback keeps the public page usable.
 */
export function startHomeBoot(
  hasSession: () => Promise<boolean>,
  callbacks: HomeBootCallbacks,
  reducedMotion: boolean,
): () => void {
  const started = Date.now();
  let active = true;
  let phase: "pending" | "ready" | "timed-out" = "pending";
  let redirected = false;
  let revealed = false;
  let dashboardWanted = false;
  let progress = 0;
  let countTicker: ReturnType<typeof setInterval> | undefined;
  let finishTimer: ReturnType<typeof setTimeout> | undefined;
  let readyTimer: ReturnType<typeof setTimeout> | undefined;
  let navTimer: ReturnType<typeof setTimeout> | undefined;
  const ticker = reducedMotion
    ? undefined
    : setInterval(() => report(pendingHomeProgress(Date.now() - started)), 90);

  function report(next: number) {
    if (!active || next <= progress) return;
    progress = next;
    callbacks.onProgress(next);
  }

  function reveal() {
    if (!active || revealed) return;
    revealed = true;
    callbacks.onReveal();
  }

  function redirect() {
    if (!active || redirected) return;
    redirected = true;
    try {
      callbacks.onDashboard();
    } catch {
      // Navigation should not leave a permanent loader.
    }
  }

  function finish() {
    if (!active) return;
    clearInterval(countTicker);
    report(100);
    readyTimer = setTimeout(() => {
      if (!active) return;
      if (dashboardWanted) {
        navTimer = setTimeout(reveal, HOME_NAV_TIMEOUT_MS);
        redirect();
      } else {
        reveal();
      }
    }, reducedMotion ? 0 : HOME_READY_HOLD_MS);
  }

  function complete(signedIn: boolean, timedOut = false) {
    if (!active || phase !== "pending") return;
    phase = timedOut ? "timed-out" : "ready";
    dashboardWanted = signedIn;
    clearInterval(ticker);
    clearTimeout(authTimer);

    if (reducedMotion) {
      finish();
      return;
    }

    // Fast sessions get a visible count-up, with at most 500 ms of intro
    // including the 100% hold. Slow checks only add a short final section.
    const countStarted = Date.now();
    const from = progress;
    const duration = Math.max(HOME_FINISH_MIN_MS, HOME_FINISH_TARGET_MS - Math.max(0, countStarted - started));
    countTicker = setInterval(() => {
      const fraction = Math.min(1, Math.max(0, (Date.now() - countStarted) / duration));
      const eased = 1 - (1 - fraction) ** 3;
      report(Math.min(99, Math.floor(from + (100 - from) * eased)));
    }, HOME_COUNT_STEP_MS);
    finishTimer = setTimeout(finish, duration);
  }

  const authTimer = setTimeout(() => complete(false, true), HOME_AUTH_TIMEOUT_MS);

  // The promise hop also catches synchronous errors (e.g. missing app config).
  Promise.resolve().then(() => active ? hasSession() : false).then(
    (signedIn) => {
      if (!active) return;
      if (phase === "timed-out" && signedIn) {
        dashboardWanted = true;
        if (revealed) redirect();
      } else {
        complete(signedIn);
      }
    },
    () => complete(false),
  );

  return () => {
    active = false;
    clearInterval(ticker);
    clearInterval(countTicker);
    clearTimeout(authTimer);
    clearTimeout(finishTimer);
    clearTimeout(readyTimer);
    clearTimeout(navTimer);
  };
}
