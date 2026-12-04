// An unresolved completion lives only as long as this mounted workout screen.
// No workout content or retry token is written to browser storage.
export function createArenaCompletionController(makeId = () => globalThis.crypto.randomUUID()) {
  let pending = null;
  let inFlight = false;
  let closed = false;

  function begin(exercises) {
    if (inFlight || closed) return null;
    if (!pending) {
      const snapshot = exercises.map(({ slug, sets, weight_kg }) => {
        if (typeof slug !== "string" || !slug || !Number.isInteger(sets) || sets < 0 || sets > 20) {
          throw new Error("Bitte überprüfe deine eingetragenen Sätze.");
        }
        if (weight_kg !== null && (!Number.isFinite(weight_kg) || weight_kg < 0 || weight_kg > 1000)) {
          throw new Error("Bitte gib ein Gewicht zwischen 0 und 1000 kg ein.");
        }
        return Object.freeze({ slug, sets, weight_kg });
      });
      // The legacy RPC expects only completed exercises, not unstarted selections.
      const completed = snapshot.filter(({ sets }) => sets > 0);
      if (!completed.length) throw new Error("Trage mindestens einen abgeschlossenen Satz ein.");
      pending = Object.freeze({ p_idempotency: makeId(), p_exercises: Object.freeze(completed) });
    }
    inFlight = true;
    return pending;
  }

  function settle(id, success) {
    if (!inFlight || pending?.p_idempotency !== id) return false;
    inFlight = false;
    if (success) {
      pending = null;
      closed = true;
    }
    return true;
  }

  function discard() {
    if (inFlight) return false;
    pending = null;
    closed = true;
    return true;
  }

  function openNext() {
    if (inFlight || pending) return false;
    closed = false;
    return true;
  }

  return { begin, settle, discard, openNext };
}
