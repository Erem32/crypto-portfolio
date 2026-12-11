import { describe, expect, it } from "vitest";
import { nextSort, sortCoins } from "./sortCoins";

const coins = [
  { symbol: "BTC", rank: 1, priceUSD: 50000, change24hPct: -1 },
  { symbol: "ETH", rank: 2, priceUSD: 3000, change24hPct: 4 },
  { symbol: "ADA", rank: 3, priceUSD: 0.5, change24hPct: 2 },
];

const symbols = (list) => list.map((c) => c.symbol);

describe("sortCoins", () => {
  it("sorts by a numeric field in either direction", () => {
    expect(symbols(sortCoins(coins, { key: "change24hPct", dir: "desc" }))).toEqual(["ETH", "ADA", "BTC"]);
    expect(symbols(sortCoins(coins, { key: "priceUSD", dir: "asc" }))).toEqual(["ADA", "ETH", "BTC"]);
  });

  it("sorts by symbol alphabetically", () => {
    expect(symbols(sortCoins(coins, { key: "name", dir: "asc" }))).toEqual(["ADA", "BTC", "ETH"]);
  });

  it("does not change the input", () => {
    sortCoins(coins, { key: "priceUSD", dir: "asc" });
    expect(symbols(coins)).toEqual(["BTC", "ETH", "ADA"]);
  });
});

describe("nextSort", () => {
  it("flips the direction of the active column", () => {
    expect(nextSort({ key: "priceUSD", dir: "desc" }, "priceUSD")).toEqual({ key: "priceUSD", dir: "asc" });
  });

  it("starts numbers high-to-low and rank low-to-high", () => {
    expect(nextSort({ key: "rank", dir: "asc" }, "change24hPct").dir).toBe("desc");
    expect(nextSort({ key: "priceUSD", dir: "desc" }, "rank").dir).toBe("asc");
  });
});
