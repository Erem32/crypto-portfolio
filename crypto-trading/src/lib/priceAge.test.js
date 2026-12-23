import { describe, expect, it } from "vitest";
import { oldPricesFrom } from "./priceAge";

const NOW = Date.parse("2026-12-23T21:00:00Z");
const at = (updatedAt) => ({ symbol: "BTC", updatedAt });

describe("oldPricesFrom", () => {
  it("calls prices from the last ten minutes live", () => {
    expect(oldPricesFrom([at("2026-12-23T20:51:00Z")], NOW)).toBeNull();
  });

  it("returns the time of the newest price when all of them are older", () => {
    const coins = [at("2026-12-23T18:00:00Z"), at("2026-12-23T20:30:00Z")];

    expect(oldPricesFrom(coins, NOW)).toBe(Date.parse("2026-12-23T20:30:00Z"));
  });

  it("says nothing when the time is unknown", () => {
    expect(oldPricesFrom([], NOW)).toBeNull();
    expect(oldPricesFrom([at(null), {}], NOW)).toBeNull();
  });
});
