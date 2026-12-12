import { Link } from "react-router-dom";
import { useMarket } from "../../../api/useMarket";
import { formatPrice } from "../../lib/format";
import { Card, CardHeader } from "../../ui/Card";
import Change from "../../ui/Change";
import CoinIcon from "../../ui/CoinIcon";
import Skeleton from "../../ui/Skeleton";

function MoverList({ title, coins }) {
  return (
    <div>
      <h3 className="px-3 pb-1 text-[11px] font-medium tracking-wide text-fg-subtle uppercase">
        {title}
      </h3>
      <ul>
        {coins.map((c) => (
          <li key={c.symbol} className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-surface-2">
            <CoinIcon src={c.logoUrl} symbol={c.symbol} className="size-6" />
            <Link to={`/market/${c.symbol}`} className="flex-1 text-sm font-medium text-fg hover:text-accent-strong hover:underline underline-offset-2">{c.symbol}</Link>
            <span className="num text-xs text-fg-muted">{formatPrice(c.priceUSD)}</span>
            <Change value={c.change24hPct} className="w-20 justify-end text-xs" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Biggest 24-hour gainers and losers across the market. */
function MarketMovers({ className }) {
  const { coins, isLoading, error } = useMarket();
  const sorted = [...coins].sort((a, b) => b.change24hPct - a.change24hPct);

  return (
    <Card className={className}>
      <CardHeader title="Market movers" description="Last 24 hours" />
      <div className="space-y-3 p-2 sm:p-3">
        {isLoading ? (
          <Skeleton className="h-56" />
        ) : error ? (
          <p className="p-3 text-sm text-loss">Market data is unavailable.</p>
        ) : (
          <>
            <MoverList title="Top gainers" coins={sorted.slice(0, 3)} />
            <MoverList title="Top losers" coins={sorted.slice(-3).reverse()} />
          </>
        )}
      </div>
    </Card>
  );
}

export default MarketMovers;
