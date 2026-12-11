/**
 * Sort market rows. "rank" keeps the API's market-cap order; the other keys
 * sort by that field. Returns a new array.
 */
export function sortCoins(coins, { key, dir }) {
  const factor = dir === "asc" ? 1 : -1;
  return [...coins].sort((a, b) => {
    if (key === "name") return factor * a.symbol.localeCompare(b.symbol);
    return factor * ((a[key] ?? 0) - (b[key] ?? 0));
  });
}

/** Clicking the active column flips the order; a new column starts descending. */
export function nextSort(current, key) {
  if (current.key === key) {
    return { key, dir: current.dir === "asc" ? "desc" : "asc" };
  }
  return { key, dir: key === "rank" || key === "name" ? "asc" : "desc" };
}
