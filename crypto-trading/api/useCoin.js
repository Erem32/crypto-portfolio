import { useEffect, useState } from "react";
import { apiFetch } from "./apiClient";

const REFRESH_MS = 30_000;

/** One coin's live price and market stats, refreshed every 30 seconds. */
export function useCoin(symbol) {
  const [state, setState] = useState({ coin: null, loading: true, notFound: false, error: null });

  useEffect(() => {
    let cancelled = false;
    setState({ coin: null, loading: true, notFound: false, error: null });

    async function load() {
      try {
        const res = await apiFetch(`/market/${encodeURIComponent(symbol)}`);
        if (cancelled) return;
        if (res.status === 404) {
          setState({ coin: null, loading: false, notFound: true, error: null });
          return;
        }
        if (!res.ok) throw new Error("Market data is temporarily unavailable.");
        const coin = await res.json();
        if (!cancelled) setState({ coin, loading: false, notFound: false, error: null });
      } catch (error) {
        if (!cancelled) setState((prev) => ({ ...prev, loading: false, error }));
      }
    }

    load();
    const id = setInterval(load, REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [symbol]);

  return state;
}

/** Price history for one coin over "1d", "7d", "30d" or "1y". */
export function useCoinChart(symbol, range) {
  const [state, setState] = useState({ points: [], loading: true, error: null });

  useEffect(() => {
    let cancelled = false;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    apiFetch(`/market/${encodeURIComponent(symbol)}/chart?range=${range}`)
      .then((res) => {
        if (!res.ok) throw new Error("The price chart is temporarily unavailable.");
        return res.json();
      })
      .then((points) => !cancelled && setState({ points, loading: false, error: null }))
      .catch((error) => !cancelled && setState({ points: [], loading: false, error }));
    return () => {
      cancelled = true;
    };
  }, [symbol, range]);

  return state;
}
