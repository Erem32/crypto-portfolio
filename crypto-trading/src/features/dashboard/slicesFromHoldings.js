/**
 * Allocation slices for the donut chart: the largest positions, then
 * "Others", plus cash. Values come from the server's market_value_usd.
 */
export function slicesFromHoldings(holdings, cashUSD, maxSlices = 5) {
  const list = Array.isArray(holdings) ? holdings : [];
  const cash = Number(cashUSD) || 0;

  const slices = list
    .map((h) => ({ label: h.symbol, value: Number(h.market_value_usd) || 0 }))
    .filter((s) => s.value > 0);
  if (cash > 0) slices.push({ label: "Cash", value: cash });

  const total = slices.reduce((sum, s) => sum + s.value, 0);
  if (total === 0) return [];

  slices.sort((a, b) => b.value - a.value);
  const head = slices.slice(0, maxSlices);
  const othersValue = slices
    .slice(maxSlices)
    .reduce((sum, s) => sum + s.value, 0);
  if (othersValue > 0) head.push({ label: "Others", value: othersValue });

  return head.map((s) => ({
    label: s.label,
    valueUSD: s.value,
    pct: (s.value / total) * 100,
  }));
}
