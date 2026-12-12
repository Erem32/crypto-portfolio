import { describe, expect, it } from "vitest";
import { filtersFromParams, paramsFromFilters, rangeLabel } from "./historyParams";

describe("history URL parameters", () => {
  it("reads filters from the URL", () => {
    const filters = filtersFromParams(
      new URLSearchParams("coin=btc&side=sell&from=2026-12-01&to=2026-12-12&page=3")
    );
    expect(filters).toEqual({
      page: 3,
      symbol: "BTC",
      side: "SELL",
      dateFrom: "2026-12-01",
      dateTo: "2026-12-12",
    });
  });

  it("ignores values it does not understand", () => {
    const filters = filtersFromParams(new URLSearchParams("side=hold&from=yesterday&page=-2"));
    expect(filters).toEqual({ page: 1, symbol: "", side: "", dateFrom: "", dateTo: "" });
  });

  it("round-trips and leaves defaults out of the URL", () => {
    const filters = { page: 1, symbol: "ETH", side: "", dateFrom: "", dateTo: "" };
    expect(paramsFromFilters(filters).toString()).toBe("coin=ETH");
    expect(filtersFromParams(paramsFromFilters(filters))).toEqual(filters);
  });
});

describe("rangeLabel", () => {
  it("describes the visible rows", () => {
    expect(rangeLabel(1, 57)).toBe("1–20 of 57");
    expect(rangeLabel(3, 57)).toBe("41–57 of 57");
    expect(rangeLabel(1, 0)).toBe("0 trades");
  });
});
