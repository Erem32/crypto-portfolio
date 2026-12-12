import { cn } from "../lib/cn";
import { formatPrice } from "../lib/format";
import Change from "./Change";
import CoinIcon from "./CoinIcon";

/**
 * Scrolling strip of live prices. The list is doubled so the loop is seamless.
 * `compact` is the slim version under the app's top bar.
 */
function PriceTicker({ coins, compact = false }) {
  const height = compact ? "h-8" : "h-12";
  if (coins.length === 0) return <div className={height} />;
  const loop = [...coins, ...coins];
  return (
    <div
      aria-label="Live prices"
      className={cn(
        "group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]",
        compact ? "bg-canvas" : "border-y border-line bg-surface/50"
      )}
    >
      <ul className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {loop.map((coin, i) => (
          <li
            key={`${coin.symbol}-${i}`}
            aria-hidden={i >= coins.length}
            className={cn(
              "flex items-center gap-2",
              height,
              compact ? "px-4 text-xs" : "px-6 text-sm"
            )}
          >
            <CoinIcon
              src={coin.logoUrl}
              symbol={coin.symbol}
              className={compact ? "size-4" : "size-5"}
            />
            <span className="font-medium text-fg">{coin.symbol}</span>
            <span className="num text-fg-muted">{formatPrice(coin.priceUSD)}</span>
            <Change value={coin.change24hPct} className="text-xs" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PriceTicker;
