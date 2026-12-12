import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useCoin, useCoinChart } from "../../api/useCoin";
import { usePortfolio } from "../../api/apiPortfolio";
import { useAuth } from "../../context/AuthContext";
import CoinStats from "../features/coin/CoinStats";
import CoinTrades from "../features/coin/CoinTrades";
import OrderPanel from "../features/coin/OrderPanel";
import PositionPanel from "../features/coin/PositionPanel";
import PriceChart from "../features/coin/PriceChart";
import { formatPrice } from "../lib/format";
import { ButtonLink } from "../ui/Button";
import { Card, CardHeader } from "../ui/Card";
import Change from "../ui/Change";
import CoinIcon from "../ui/CoinIcon";
import ErrorBanner from "../ui/ErrorBanner";
import SegmentedControl from "../ui/SegmentedControl";
import Skeleton from "../ui/Skeleton";

const RANGES = { "1D": "1d", "7D": "7d", "1M": "30d", "1Y": "1y" };

function BackLink() {
  return (
    <Link
      to="/market"
      className="inline-flex items-center gap-1 text-xs text-fg-muted transition-colors hover:text-fg"
    >
      <ChevronLeft aria-hidden="true" className="size-3.5" />
      Market
    </Link>
  );
}

function CoinPage() {
  const symbol = useParams().symbol.toUpperCase();
  const { coin, loading, notFound, error } = useCoin(symbol);
  const [rangeLabel, setRangeLabel] = useState("7D");
  const chart = useCoinChart(symbol, RANGES[rangeLabel]);
  const portfolio = usePortfolio({ refresh: false });
  const { user } = useAuth();
  const [tradeVersion, setTradeVersion] = useState(0);

  if (notFound) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-fg">{symbol} isn&apos;t one of the coins you can trade here.</p>
        <ButtonLink to="/market" variant="secondary" size="sm" className="mt-4">
          Back to the market
        </ButtonLink>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-14 w-72" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (error && !coin) {
    return <ErrorBanner message={error.message} />;
  }

  const holding = portfolio.holdings.find((h) => h.symbol === symbol);

  function handleFilled() {
    portfolio.reload();
    setTradeVersion((v) => v + 1);
  }

  return (
    <div className="space-y-4">
      <div>
        <BackLink />
        <div className="mt-2 flex flex-wrap items-end gap-x-4 gap-y-2">
          <div className="flex items-center gap-3">
            <CoinIcon src={coin.logoUrl} symbol={coin.symbol} className="size-9" />
            <div>
              <h1 className="text-lg leading-tight font-semibold text-fg">{coin.name}</h1>
              <p className="text-xs text-fg-subtle">{coin.symbol} / USD</p>
            </div>
          </div>
          <div className="flex items-baseline gap-3">
            <p className="num text-2xl font-semibold text-fg">{formatPrice(coin.priceUSD)}</p>
            <Change value={coin.change24hPct} pill />
            <span className="text-2xs text-fg-subtle">24h</span>
          </div>
        </div>
      </div>

      {/* On phones the trade panel follows the chart; on desktop it is a side column. */}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="lg:col-start-1">
          <CardHeader
            title="Price"
            description="USD, from CoinGecko"
            action={
              <SegmentedControl
                label="Chart range"
                options={Object.keys(RANGES)}
                value={rangeLabel}
                onChange={setRangeLabel}
              />
            }
          />
          <div className="p-4 pt-3">
            {chart.error ? (
              <ErrorBanner message={chart.error.message} />
            ) : chart.loading && chart.points.length === 0 ? (
              <Skeleton className="h-72 sm:h-80" />
            ) : chart.points.length > 1 ? (
              <PriceChart points={chart.points} range={RANGES[rangeLabel]} symbol={symbol} />
            ) : (
              <p className="py-16 text-center text-xs text-fg-subtle">No price data for this range.</p>
            )}
          </div>
          <div className="border-t border-line">
            <CoinStats coin={coin} />
          </div>
        </Card>

        <div className="space-y-4 lg:sticky lg:top-28 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <OrderPanel
            coin={coin}
            cash={user?.cash_usd ?? 0}
            held={holding?.quantity ?? 0}
            onFilled={handleFilled}
          />
          <PositionPanel symbol={symbol} holding={holding} loading={portfolio.loading} />
        </div>

        <div className="min-w-0 lg:col-start-1">
          <CoinTrades symbol={symbol} version={tradeVersion} />
        </div>
      </div>
    </div>
  );
}

export default CoinPage;
