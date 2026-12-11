import { formatUSD } from "../../lib/format";
import Sparkline from "../../ui/Sparkline";

function MarketRow({ coin, onBuy }) {
  const pct = coin.change24hPct;
  const pctClass =
    pct > 0 ? "text-gain" : pct < 0 ? "text-loss" : "text-fg-muted";

  return (
    <tr className="hover:bg-surface-2 transition-colors">
      {/* Asset */}
      <td className="px-4 py-2">
        <div className="flex items-center    gap-3">
          {coin.logoUrl ? (
            <img
              src={coin.logoUrl}
              alt={coin.name}
              className="h-8 w-8 rounded-full object-cover"
            />
          ) : (
            <div
              className="size-8 rounded-full bg-surface-3"
              aria-hidden="true"
            />
          )}
          <div className="flex flex-col">
            <span className="font-medium">{coin.symbol}</span>
            <span className="text-xs text-fg-muted">{coin.name}</span>
          </div>
        </div>
      </td>

      {/* Price */}
      <td className="px-4 py-2 text-center num">
        {formatUSD(coin.priceUSD)}
      </td>

      {/* 24h % */}
      <td className={`px-4 py-2 text-center num ${pctClass}`}>
        {pct > 0 ? "+" : ""}
        {pct.toFixed(2)}%
      </td>

      {/* Sparkline */}
      <td className="px-4 py-2  flex  justify-center">
        <Sparkline data={coin.sparkline} />
      </td>

      {/* Actions */}
      <td className="px-4 py-2 text-center">
        <button
          type="button"
          onClick={() => onBuy(coin)}
          className="h-8 rounded-md bg-accent px-3 text-white hover:bg-accent-strong focus:outline-none focus:ring-2 focus:ring-accent"
        >
          Buy
        </button>
      </td>
    </tr>
  );
}

export default MarketRow;
