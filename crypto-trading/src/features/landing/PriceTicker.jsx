import { formatPrice } from "../../lib/format";
import Change from "../../ui/Change";
import CoinIcon from "../../ui/CoinIcon";

/** Scrolling strip of live prices. The list is doubled so the loop is seamless. */
function PriceTicker({ coins }) {
  if (coins.length === 0) return <div className="h-12" />;
  const loop = [...coins, ...coins];
  return (
    <div
      aria-label="Live prices"
      className="group relative overflow-hidden border-y border-line bg-surface/50 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
    >
      <ul className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {loop.map((coin, i) => (
          <li
            key={`${coin.symbol}-${i}`}
            aria-hidden={i >= coins.length}
            className="flex h-12 items-center gap-2 px-6 text-sm"
          >
            <CoinIcon src={coin.logoUrl} symbol={coin.symbol} className="size-5" />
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
