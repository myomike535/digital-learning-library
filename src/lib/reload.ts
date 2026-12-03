const RELOAD_FLAG = 'mll:chunk-reload';

/** True for errors thrown when a lazily-loaded chunk can't be fetched (typically after a new deploy). */
export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i.test(
    message,
  );
}

/**
 * Reload the page once to pick up the new deployment's files. Returns `false` if a
 * reload was already attempted in this tab (so we never loop).
 */
export function reloadOnce(): boolean {
  try {
    if (sessionStorage.getItem(RELOAD_FLAG)) return false;
    sessionStorage.setItem(RELOAD_FLAG, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

/** Call after a successful start so a later deploy can trigger one reload again. */
export function clearReloadFlag() {
  try {
    sessionStorage.removeItem(RELOAD_FLAG);
  } catch {
    /* storage unavailable */
  }
}
