import { describe, expect, it, vi } from "vitest";

vi.stubEnv("VITE_API_URL", "http://api.test");
const { historyQuery } = await import("./apiTransactions");

describe("historyQuery", () => {
  it("maps the filters to the API's parameter names", () => {
    const query = historyQuery({
      page: 2,
      pageSize: 50,
      symbol: "BTC",
      side: "SELL",
      dateFrom: "2026-12-01",
      dateTo: "2026-12-12",
    });

    expect(Object.fromEntries(new URLSearchParams(query))).toEqual({
      page: "2",
      page_size: "50",
      symbol: "BTC",
      side: "SELL",
      date_from: "2026-12-01",
      date_to: "2026-12-12",
    });
  });

  it("leaves out empty filters", () => {
    expect(historyQuery({ page: 1, symbol: "", side: undefined })).toBe("page=1");
    expect(historyQuery()).toBe("");
  });
});
