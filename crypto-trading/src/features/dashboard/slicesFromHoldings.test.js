import { describe, expect, it } from "vitest";
import { slicesFromHoldings } from "./slicesFromHoldings";

const holding = (symbol, value) => ({ symbol, market_value_usd: value });

describe("slicesFromHoldings", () => {
  it("returns nothing for an empty portfolio", () => {
    expect(slicesFromHoldings([], 0)).toEqual([]);
  });

  it("sorts by value and includes cash", () => {
    const slices = slicesFromHoldings([holding("ETH", 300), holding("BTC", 600)], 100);
    expect(slices.map((s) => s.label)).toEqual(["BTC", "ETH", "Cash"]);
    expect(slices.map((s) => s.pct)).toEqual([60, 30, 10]);
  });

  it("groups everything past the limit into Others", () => {
    const holdings = ["A", "B", "C", "D"].map((s, i) => holding(s, 40 - i * 10));
    const slices = slicesFromHoldings(holdings, 0, 2);
    expect(slices.map((s) => [s.label, s.valueUSD])).toEqual([
      ["A", 40],
      ["B", 30],
      ["Others", 30],
    ]);
  });
});
