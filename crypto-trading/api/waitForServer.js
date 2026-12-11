import { buildUrl } from "./apiClient";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Polls GET /health until the API answers or the deadline passes.
 *
 * The free backend host sleeps when idle and needs up to about a minute to
 * start, so the first request after a quiet period can hang or fail.
 * Resolves true when the server is up, false when it never answered.
 */
export async function waitForServer({
  deadlineMs = 90_000,
  attemptTimeoutMs = 15_000,
  retryDelayMs = 2_000,
  fetchImpl = fetch,
  sleepImpl = sleep,
  now = Date.now,
} = {}) {
  const startedAt = now();

  while (now() - startedAt < deadlineMs) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), attemptTimeoutMs);
    try {
      const res = await fetchImpl(buildUrl("/health"), {
        signal: controller.signal,
      });
      if (res.ok) return true;
    } catch {
      // Network error or timeout while the server boots: try again.
    } finally {
      clearTimeout(timer);
    }
    await sleepImpl(retryDelayMs);
  }

  return false;
}
