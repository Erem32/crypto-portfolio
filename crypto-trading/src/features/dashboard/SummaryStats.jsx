import { Banknote, Coins, TrendingUp, Wallet } from "lucide-react";
import { formatSignedUSD, formatUSD, toneOf } from "../../lib/format";
import Change from "../../ui/Change";
import Skeleton from "../../ui/Skeleton";
import Stat from "../../ui/Stat";

function SummaryStats({ summary, loading }) {
  if (loading || !summary) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-[106px] rounded-xl" />
        ))}
      </div>
    );
  }

  const pnlTone = toneOf(summary.unrealized_pnl_usd);

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      <Stat
        icon={Wallet}
        label="Net worth"
        value={formatUSD(summary.net_worth_usd)}
        sub={
          <span className="flex items-center gap-1.5">
            <Change value={summary.change_24h_pct} pill />
            <span className="num">{formatSignedUSD(summary.change_24h_usd)}</span>
            <span className="hidden sm:inline">today</span>
          </span>
        }
      />
      <Stat
        icon={TrendingUp}
        label="Unrealised P&L"
        tone={pnlTone}
        value={formatSignedUSD(summary.unrealized_pnl_usd)}
        sub={<Change value={summary.unrealized_pnl_pct} />}
      />
      <Stat
        icon={Coins}
        label="Holdings"
        value={formatUSD(summary.holdings_value_usd)}
        sub={
          <span className="num">Cost {formatUSD(summary.cost_basis_usd)}</span>
        }
      />
      <Stat
        icon={Banknote}
        label="Cash"
        value={formatUSD(summary.cash_usd)}
        sub="Available to trade"
      />
    </dl>
  );
}

export default SummaryStats;
