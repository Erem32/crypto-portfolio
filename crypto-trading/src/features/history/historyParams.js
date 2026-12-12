export const PAGE_SIZE = 20;
const SIDES = new Set(["BUY", "SELL"]);
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** History filters from the page's URL, so a filtered view can be shared or bookmarked. */
export function filtersFromParams(params) {
  const page = Number.parseInt(params.get("page") ?? "1", 10);
  const side = params.get("side")?.toUpperCase();
  const dateFrom = params.get("from") ?? "";
  const dateTo = params.get("to") ?? "";
  return {
    page: Number.isFinite(page) && page > 0 ? page : 1,
    symbol: params.get("coin")?.toUpperCase() ?? "",
    side: SIDES.has(side) ? side : "",
    dateFrom: DATE.test(dateFrom) ? dateFrom : "",
    dateTo: DATE.test(dateTo) ? dateTo : "",
  };
}

/** The URL parameters for a set of filters; defaults are left out. */
export function paramsFromFilters({ page, symbol, side, dateFrom, dateTo }) {
  const params = new URLSearchParams();
  if (symbol) params.set("coin", symbol);
  if (side) params.set("side", side.toLowerCase());
  if (dateFrom) params.set("from", dateFrom);
  if (dateTo) params.set("to", dateTo);
  if (page > 1) params.set("page", String(page));
  return params;
}

/** "21–40 of 57" for the pager. */
export function rangeLabel(page, total, pageSize = PAGE_SIZE) {
  if (total === 0) return "0 trades";
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);
  return `${first}–${last} of ${total}`;
}
