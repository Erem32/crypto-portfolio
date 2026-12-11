import { describe, expect, it } from "vitest";
import { formatChange24h, formatUSD } from "./format";

describe("formatUSD", () => {
  it("formats a number as US dollars", () => {
    expect(formatUSD(1234.5)).toBe("$1,234.50");
  });

  it("rounds to two decimal places", () => {
    expect(formatUSD(0.129)).toBe("$0.13");
  });
});

describe("formatChange24h", () => {
  it("adds a plus sign and positive tone for gains", () => {
    expect(formatChange24h(2.345)).toEqual({
      roundedChange: "2.35",
      changeWithSign: "+2.35%",
      changeTone: "positive",
    });
  });

  it("keeps the minus sign and negative tone for losses", () => {
    expect(formatChange24h(-1.2)).toEqual({
      roundedChange: "-1.20",
      changeWithSign: "-1.20%",
      changeTone: "negative",
    });
  });

  it("falls back to zero when the value is missing", () => {
    expect(formatChange24h(undefined).changeWithSign).toBe("0.00%");
  });
});
