import { describe, expect, it } from "vitest";
import { floorTo, shortcutQuantity } from "./orderMath";

describe("floorTo", () => {
  it("rounds down, never up", () => {
    expect(floorTo(0.1234569)).toBe(0.123456);
    expect(floorTo(2)).toBe(2);
  });
});

describe("shortcutQuantity", () => {
  it("spends a share of the cash when buying", () => {
    expect(shortcutQuantity({ side: "BUY", fraction: 0.5, cash: 1000, price: 3 })).toBe(
      166.666666
    );
  });

  it("returns 0 when the price is unknown", () => {
    expect(shortcutQuantity({ side: "BUY", fraction: 1, cash: 1000, price: 0 })).toBe(0);
  });

  it("sells a share of the coins held", () => {
    expect(shortcutQuantity({ side: "SELL", fraction: 0.25, held: 0.0862354 })).toBe(
      0.021558
    );
  });

  it("sells exactly everything at 100%", () => {
    expect(shortcutQuantity({ side: "SELL", fraction: 1, held: 0.0862354119 })).toBe(
      0.0862354119
    );
  });
});
