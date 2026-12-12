import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { formatQty, formatSignedUSD, formatUSD, toneOf } from "../../lib/format";
import { ButtonLink } from "../../ui/Button";
import { Card, CardHeader } from "../../ui/Card";
import Change from "../../ui/Change";
import CoinIcon from "../../ui/CoinIcon";
import Skeleton from "../../ui/Skeleton";

const PNL_TONE = { gain: "text-gain", loss: "text-loss", flat: "text-fg-muted" };

/** The largest positions with their profit and loss. */
function PositionsPanel({ holdings, loading, className }) {
  const top = [...holdings]
    .sort((a, b) => b.market_value_usd - a.market_value_usd)
    .slice(0, 5);

  return (
    <Card className={className}>
      <CardHeader
        title="Top positions"
        description="Largest holdings by value"
        action={
          holdings.length > 0 && (
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1 text-xs font-medium text-accent-strong hover:text-fg"
            >
              View all <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          )
        }
      />
      <div className="p-2 sm:p-3">
        {loading ? (
          <div className="space-y-2 p-2">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : top.length === 0 ? (
          <div className="px-3 py-10 text-center">
            <p className="text-sm text-fg">You don’t own any coins yet.</p>
            <p className="mt-1 text-xs text-fg-muted">
              You start with $10,000 of simulated cash.
            </p>
            <ButtonLink to="/market" size="sm" className="mt-4">
              Browse the market
            </ButtonLink>
          </div>
        ) : (
          <ul>
            {top.map((h) => (
              <li
                key={h.symbol}
                className="flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-surface-2 sm:px-3"
              >
                <CoinIcon src={h.logo} symbol={h.symbol} />
                <div className="min-w-0 flex-1">
                  <Link to={`/market/${h.symbol}`} className="text-sm font-medium text-fg hover:text-accent-strong hover:underline underline-offset-2">{h.symbol}</Link>
                  <p className="num truncate text-xs text-fg-subtle">
                    {formatQty(h.quantity)} @ {formatUSD(h.avg_cost_usd)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="num text-sm text-fg">
                    {formatUSD(h.market_value_usd)}
                  </p>
                  <p className={`num text-xs ${PNL_TONE[toneOf(h.unrealized_pnl_usd)]}`}>
                    {formatSignedUSD(h.unrealized_pnl_usd)}
                  </p>
                </div>
                <Change
                  value={h.unrealized_pnl_pct}
                  pill
                  className="hidden w-20 justify-end sm:inline-flex"
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}

export default PositionsPanel;
