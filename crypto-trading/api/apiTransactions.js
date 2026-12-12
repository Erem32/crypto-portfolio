import { apiFetch } from "./apiClient";

async function errorMessage(res, fallback) {
  try {
    const data = await res.json();
    if (typeof data?.detail === "string") return data.detail;
  } catch {
    // The body was not JSON; keep the fallback message.
  }
  return fallback;
}

/** Query string for the history filters; empty values are left out. */
export function historyQuery({ page, pageSize, symbol, side, dateFrom, dateTo } = {}) {
  const params = new URLSearchParams();
  if (page) params.set("page", page);
  if (pageSize) params.set("page_size", pageSize);
  if (symbol) params.set("symbol", symbol);
  if (side) params.set("side", side);
  if (dateFrom) params.set("date_from", dateFrom);
  if (dateTo) params.set("date_to", dateTo);
  return params.toString();
}

/** One page of trade history: { items, total, page, page_size }. */
export async function getTransactions(filters = {}) {
  const res = await apiFetch(`/orders/history?${historyQuery(filters)}`);
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to load transactions"));
  return res.json();
}

export async function getRecentTransactions(limit = 10) {
  const { items } = await getTransactions({ page: 1, pageSize: limit });
  return items;
}

/** Downloads every trade matching the filters as trades.csv. */
export async function downloadTransactionsCsv(filters = {}) {
  // The export covers every matching trade, so paging is left out.
  const query = historyQuery({ ...filters, page: undefined, pageSize: undefined });
  const res = await apiFetch(`/orders/history.csv?${query}`);
  if (!res.ok) throw new Error(await errorMessage(res, "Failed to export transactions"));
  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = "trades.csv";
  link.click();
  URL.revokeObjectURL(url);
}
