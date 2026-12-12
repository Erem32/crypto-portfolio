import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getRecentTransactions } from "../../../api/apiTransactions";
import { formatDateTime, formatQty, formatUSD } from "../../lib/format";
import { Card, CardHeader } from "../../ui/Card";
import SideBadge from "../../ui/SideBadge";
import Skeleton from "../../ui/Skeleton";

/** The user's last few orders, linking to the full history. */
function RecentTrades({ className }) {
  const [state, setState] = useState({ items: [], loading: true, error: "" });

  useEffect(() => {
    let cancelled = false;
    getRecentTransactions(5)
      .then((items) => !cancelled && setState({ items, loading: false, error: "" }))
      .catch((err) => !cancelled && setState({ items: [], loading: false, error: err.message }));
    return () => {
      cancelled = true;
    };
  }, []);

  const { items, loading, error } = state;

  return (
    <Card className={className}>
      <CardHeader
        title="Recent trades"
        description={items[0] ? `Last order ${formatDateTime(items[0].created_at)}` : "Your latest orders"}
        action={
          items.length > 0 && (
            <Link
              to="/history"
              className="inline-flex items-center gap-1 text-xs font-medium text-accent-strong hover:text-fg"
            >
              View all <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          )
        }
      />
      {loading ? (
        <div className="space-y-2 p-4">
          <Skeleton className="h-8" />
          <Skeleton className="h-8" />
        </div>
      ) : error ? (
        <p className="px-4 py-6 text-xs text-loss">{error}</p>
      ) : items.length === 0 ? (
        <p className="px-4 py-6 text-xs text-fg-subtle">No trades yet.</p>
      ) : (
        <ul className="divide-y divide-line-soft">
          {items.map((tx) => (
            <li key={tx.id} className="flex h-10 items-center gap-3 px-4 text-[13px]">
              <SideBadge side={tx.side} />
              <Link
                to={`/market/${tx.symbol}`}
                className="w-12 font-medium text-fg underline-offset-2 hover:text-accent-strong hover:underline"
              >
                {tx.symbol}
              </Link>
              <span className="num min-w-0 flex-1 truncate text-xs text-fg-subtle">
                {formatQty(tx.quantity)}
              </span>
              <span className="num text-fg">{formatUSD(tx.total_value_usd)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export default RecentTrades;
