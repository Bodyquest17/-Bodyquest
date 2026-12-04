export const HOME_AUTH_TIMEOUT_MS = 4_000;
export const HOME_READY_HOLD_MS = 160;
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
  let readyTimer: ReturnType<typeof setTimeout> | undefined;
  let navTimer: ReturnType<typeof setTimeout> | undefined;
  const ticker = reducedMotion
    ? undefined
    : setInterval(() => callbacks.onProgress(pendingHomeProgress(Date.now() - started)), 90);

  function redirect() {
    if (!active || redirected) return;
    redirected = true;
    try {
      callbacks.onDashboard();
    } catch {
      // Navigation should not leave a permanent loader.
    }
  }

  function complete(signedIn: boolean, timedOut = false) {
    if (!active || phase !== "pending") return;
    phase = timedOut ? "timed-out" : "ready";
    clearInterval(ticker);
    clearTimeout(authTimer);
    callbacks.onProgress(100);
    readyTimer = setTimeout(() => {
      if (!active) return;
      if (signedIn) {
        navTimer = setTimeout(() => {
          if (active) callbacks.onReveal();
        }, HOME_NAV_TIMEOUT_MS);
        redirect();
      } else {
        callbacks.onReveal();
      }
    }, reducedMotion ? 0 : HOME_READY_HOLD_MS);
  }

  const authTimer = setTimeout(() => complete(false, true), HOME_AUTH_TIMEOUT_MS);

  // The promise hop also catches synchronous errors (e.g. missing app config).
  Promise.resolve().then(() => active ? hasSession() : false).then(
    (signedIn) => {
      if (phase === "timed-out" && signedIn) redirect();
      else complete(signedIn);
    },
    () => complete(false),
  );

  return () => {
    active = false;
    clearInterval(ticker);
    clearTimeout(authTimer);
    clearTimeout(readyTimer);
    clearTimeout(navTimer);
  };
}
