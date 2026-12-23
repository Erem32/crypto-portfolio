// CoinGecko changes its prices about once a minute. After ten minutes, they are no longer called live.
const LIVE_MS = 10 * 60_000;

/** The time of the newest price if it is too old to be called live, or null. */
export function oldPricesFrom(coins, now = Date.now()) {
  const times = coins.map((coin) => Date.parse(coin.updatedAt)).filter(Number.isFinite);
  if (times.length === 0) return null;
  const newest = Math.max(...times);
  return now - newest > LIVE_MS ? newest : null;
}
