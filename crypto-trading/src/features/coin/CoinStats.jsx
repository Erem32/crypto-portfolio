import { formatCompactUSD, formatPrice, formatQty } from "../../lib/format";

const compactQty = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 2,
});

function value(n, format) {
  return Number.isFinite(n) ? format(n) : "—";
}

/** Market cap, volume, 24h range, supply and all-time high. */
function CoinStats({ coin }) {
  const stats = [
    { label: "Market cap", value: value(coin.marketCapUSD, formatCompactUSD) },
    { label: "Volume 24h", value: value(coin.volume24hUSD, formatCompactUSD) },
    { label: "24h high", value: value(coin.high24hUSD, formatPrice) },
    { label: "24h low", value: value(coin.low24hUSD, formatPrice) },
    {
      label: "Circulating supply",
      value: value(coin.circulatingSupply, (n) =>
        n >= 1e6 ? compactQty.format(n) : formatQty(n)
      ),
      unit: coin.symbol,
    },
    { label: "All-time high", value: value(coin.athUSD, formatPrice) },
  ];

  return (
    <dl className="grid grid-cols-2 gap-px bg-line-soft sm:grid-cols-3">
      {stats.map((stat) => (
        <div key={stat.label} className="bg-surface px-4 py-3">
          <dt className="text-2xs font-medium tracking-wide text-fg-subtle uppercase">
            {stat.label}
          </dt>
          <dd className="num mt-1 text-sm font-semibold text-fg">
            {stat.value}
            {stat.unit && stat.value !== "—" && (
              <span className="ml-1 text-2xs font-normal text-fg-subtle">{stat.unit}</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default CoinStats;
