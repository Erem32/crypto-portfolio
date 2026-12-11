import { describe, expect, it, vi } from "vitest";

vi.stubEnv("VITE_API_URL", "http://api.test");
const { waitForServer } = await import("./waitForServer");

function fakeClock() {
  let time = 0;
  return {
    now: () => time,
    sleepImpl: async (ms) => {
      time += ms;
    },
  };
}

describe("waitForServer", () => {
  it("resolves true as soon as /health answers", async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true });

    await expect(waitForServer({ fetchImpl, ...fakeClock() })).resolves.toBe(
      true,
    );
    expect(fetchImpl).toHaveBeenCalledWith(
      "http://api.test/health",
      expect.anything(),
    );
  });

  it("keeps retrying while the server boots", async () => {
    const fetchImpl = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce({ ok: false, status: 502 })
      .mockResolvedValueOnce({ ok: true });

    await expect(waitForServer({ fetchImpl, ...fakeClock() })).resolves.toBe(
      true,
    );
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });

  it("gives up after the deadline", async () => {
    const fetchImpl = vi
      .fn()
      .mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(
      waitForServer({
        fetchImpl,
        deadlineMs: 10_000,
        retryDelayMs: 2_000,
        ...fakeClock(),
      }),
    ).resolves.toBe(false);
    expect(fetchImpl).toHaveBeenCalledTimes(5);
  });
});
