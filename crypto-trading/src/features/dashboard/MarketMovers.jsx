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
      <h3 className="border-b border-line-soft px-4 py-1.5 text-2xs font-medium tracking-wide text-fg-subtle uppercase">
        {title}
      </h3>
      <ul className="divide-y divide-line-soft">
        {coins.map((c) => (
          <li key={c.symbol} className="flex h-9 items-center gap-2.5 px-4 text-[13px]">
            <CoinIcon src={c.logoUrl} symbol={c.symbol} className="size-5" />
            <Link
              to={`/market/${c.symbol}`}
              className="flex-1 font-medium text-fg underline-offset-2 hover:text-accent-strong hover:underline"
            >
              {c.symbol}
            </Link>
            <span className="num text-xs text-fg-muted">{formatPrice(c.priceUSD)}</span>
            <Change value={c.change24hPct} className="w-[4.5rem] justify-end text-xs" />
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
      {isLoading ? (
        <div className="p-4">
          <Skeleton className="h-48" />
        </div>
      ) : error && coins.length === 0 ? (
        <p className="px-4 py-6 text-xs text-loss">Market data is unavailable.</p>
      ) : (
        <>
          <MoverList title="Top gainers" coins={sorted.slice(0, 3)} />
          <MoverList title="Top losers" coins={sorted.slice(-3).reverse()} />
        </>
      )}
    </Card>
  );
}

export default MarketMovers;
