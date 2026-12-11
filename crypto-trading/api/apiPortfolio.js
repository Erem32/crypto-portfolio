import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "./apiClient";

const REFRESH_MS = 30_000;

async function getJson(path) {
  const res = await apiFetch(path);
  if (res.status === 503) {
    throw new Error("Market data is temporarily unavailable.");
  }
  if (!res.ok) throw new Error(`Failed to load ${path} (HTTP ${res.status})`);
  return res.json();
}

/**
 * Holdings valued at live prices plus the portfolio summary. Both are
 * calculated by the server, so the browser only displays them.
 */
export function usePortfolio({ refresh = true } = {}) {
  const [state, setState] = useState({
    holdings: [],
    summary: null,
    loading: true,
    error: null,
  });

  const reload = useCallback(async () => {
    try {
      const [holdings, summary] = await Promise.all([
        getJson("/portfolio/"),
        getJson("/portfolio/summary"),
      ]);
      setState({ holdings, summary, loading: false, error: null });
    } catch (error) {
      setState((prev) => ({ ...prev, loading: false, error }));
    }
  }, []);

  useEffect(() => {
    reload();
    if (!refresh) return undefined;
    const id = setInterval(reload, REFRESH_MS);
    return () => clearInterval(id);
  }, [reload, refresh]);

  return { ...state, reload };
}
