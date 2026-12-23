import { formatDateTime, formatPrice } from "../../lib/format";
import { oldPricesFrom } from "../../lib/priceAge";
import Change from "../../ui/Change";
import CoinIcon from "../../ui/CoinIcon";
import Skeleton from "../../ui/Skeleton";
import Sparkline from "../../ui/Sparkline";

/** A small window of the live market, shown beside the hero text. */
function MarketPreview({ coins, loading }) {
  const from = oldPricesFrom(coins);
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-accent/25 via-transparent to-[#9b5cff]/25 blur-2xl"
      />
      <div className="relative overflow-hidden rounded-2xl border border-line-strong bg-surface/90 shadow-2xl shadow-black/60 backdrop-blur">
        <div className="flex items-center gap-1.5 border-b border-line px-4 py-3">
          <span className="size-2.5 rounded-full bg-loss/70" />
          <span className="size-2.5 rounded-full bg-warn/70" />
          <span className="size-2.5 rounded-full bg-gain/70" />
          <span className="ml-3 text-xs text-fg-subtle">
            Market · {from ? formatDateTime(from) : "live"}
          </span>
        </div>
        {!loading && coins.length === 0 && (
          <p className="px-4 py-14 text-center text-sm text-fg-muted">
            Live prices are temporarily unavailable.
          </p>
        )}
        <ul className="divide-y divide-line/70">
          {loading
            ? Array.from({ length: 5 }, (_, i) => (
                <li key={i} className="px-4 py-3">
                  <Skeleton className="h-8" />
                </li>
              ))
            : coins.slice(0, 5).map((coin) => (
                <li key={coin.symbol} className="flex items-center gap-3 px-4 py-3">
                  <CoinIcon src={coin.logoUrl} symbol={coin.symbol} />
                  <div className="w-16">
                    <p className="text-sm font-medium text-fg">{coin.symbol}</p>
                    <p className="truncate text-xs text-fg-subtle">{coin.name}</p>
                  </div>
                  <div className="hidden flex-1 justify-center sm:flex">
                    <Sparkline data={coin.sparkline} width={120} height={28} />
                  </div>
                  <div className="ml-auto text-right">
                    <p className="num text-sm text-fg">{formatPrice(coin.priceUSD)}</p>
                    <Change value={coin.change24hPct} className="text-xs" />
                  </div>
                </li>
              ))}
        </ul>
      </div>
    </div>
  );
}

export default MarketPreview;
