import { describe, expect, it } from "vitest";
import { chartTicks } from "./chartTicks";

const at = (...args) => new Date(...args).getTime();

describe("chartTicks", () => {
  it("puts one tick on each midnight for a week", () => {
    const ticks = chartTicks("7d", at(2026, 11, 5, 17, 30), at(2026, 11, 12, 17, 30));
    expect(ticks).toHaveLength(7);
    expect(ticks[0]).toBe(at(2026, 11, 6));
    expect(new Set(ticks.map((t) => new Date(t).getDate())).size).toBe(7);
  });

  it("uses every fourth hour for a day", () => {
    const ticks = chartTicks("1d", at(2026, 11, 11, 17, 30), at(2026, 11, 12, 17, 30));
    expect(ticks[0]).toBe(at(2026, 11, 11, 20));
    expect(ticks.every((t) => new Date(t).getHours() % 4 === 0)).toBe(true);
  });

  it("uses every fifth day for a month", () => {
    const ticks = chartTicks("30d", at(2026, 10, 12, 9), at(2026, 11, 12, 9));
    expect(ticks[1] - ticks[0]).toBeGreaterThanOrEqual(5 * 86_400_000 - 3_600_000);
    expect(ticks).toHaveLength(6);
  });

  it("uses the first of each month for a year", () => {
    const ticks = chartTicks("1y", at(2025, 11, 12), at(2026, 11, 12));
    expect(ticks).toHaveLength(12);
    expect(ticks.every((t) => new Date(t).getDate() === 1)).toBe(true);
  });
});
