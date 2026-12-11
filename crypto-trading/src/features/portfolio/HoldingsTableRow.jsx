import { formatChange24h, formatUSD } from "../../lib/format";
import Sparkline from "../../ui/Sparkline";
function HoldingsTableRow({ holding, onSell }) {
  const pct = holding.change24hPct;

  const pctClass =
    pct > 0 ? "text-gain" : pct < 0 ? "text-loss" : "text-fg-muted";

  const { roundedChange } = formatChange24h(holding.change24hPct);
  const hasLogo = Boolean(holding.logo);

  return (
    <tr className="hover:bg-surface-2 transition-colors">
      {/* Asset */}
      <td className="px-4 py-2">
        <div className="flex items-center gap-3">
          {hasLogo ? (
            <img
              src={holding.logo}
              alt={holding.symbol}
              className="size-8 rounded-full object-cover bg-surface-2"
            />
          ) : (
            <div
              className="size-8 rounded-full bg-surface-3"
              aria-hidden="true"
            />
          )}
          <div className="flex flex-col">
            <span className="font-medium">{holding.symbol}</span>
            <span className="text-xs text-fg-muted">{holding.name}</span>
          </div>
        </div>
      </td>

      {/* Quantity */}
      <td className="text-center px-4 py-2 num">{holding.quantity}</td>

      {/* Average Price */}
      <td className="text-center px-4 py-2 num">
        {formatUSD(holding.price)}
      </td>

      {/* Value */}
      <td className="text-center px-4 py-2 num">
        {formatUSD(holding.price * holding.quantity)}
      </td>

      {/* 24h change */}
      <td className={`text-center px-4 py-2 num ${pctClass}`}>
        {pct > 0 ? "+" : ""} {roundedChange} %
      </td>

      {/* Sparkline */}
      <td className="px-4 py-2 flex justify-center">
        <Sparkline data={holding.sparkline} />
      </td>

      <td className="text-center px-4 py-2">
        <button
          className="h-8 rounded-md bg-accent px-3 text-white hover:bg-accent-strong focus:outline-none focus:ring-2 focus:ring-accent"
          onClick={() => onSell(holding)}
        >
          sell
        </button>
      </td>
    </tr>
  );
}

export default HoldingsTableRow;
