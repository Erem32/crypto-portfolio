import { cn } from "../../lib/cn";
import { formatPct, formatSignedUSD, formatUSD, toneOf } from "../../lib/format";
import { Card } from "../../ui/Card";
import Change from "../../ui/Change";
import Skeleton from "../../ui/Skeleton";

const TONES = { gain: "text-gain", loss: "text-loss", flat: "text-fg" };

function Kpi({ label, value, tone = "flat", children }) {
  return (
    <div className="min-w-0 bg-surface px-4 py-3.5 sm:px-5">
      <dt className="text-2xs font-medium tracking-wide text-fg-subtle uppercase">{label}</dt>
      <dd className={cn("num mt-1.5 truncate text-xl font-semibold sm:text-[22px]", TONES[tone])}>
        {value}
      </dd>
      <dd className="num mt-1 truncate text-2xs text-fg-muted">{children}</dd>
    </div>
  );
}

/** The headline numbers in one strip. Every value is calculated by the server. */
function SummaryStats({ summary, positions, loading }) {
  if (loading || !summary) {
    return <Skeleton className="h-[86px] rounded-xl" />;
  }

  const cashShare = summary.net_worth_usd > 0 ? (summary.cash_usd / summary.net_worth_usd) * 100 : 0;

  return (
    <Card className="overflow-hidden">
      <dl className="grid grid-cols-2 gap-px bg-line-soft lg:grid-cols-4">
        <Kpi label="Net worth" value={formatUSD(summary.net_worth_usd)}>
          <span className="inline-flex items-center gap-1.5">
            <Change value={summary.change_24h_pct} className="text-2xs" />
            <span className={TONES[toneOf(summary.change_24h_usd)]}>
              {formatSignedUSD(summary.change_24h_usd)}
            </span>
            <span>24h</span>
          </span>
        </Kpi>
        <Kpi
          label="Unrealised P&L"
          value={formatSignedUSD(summary.unrealized_pnl_usd)}
          tone={toneOf(summary.unrealized_pnl_usd)}
        >
          {formatPct(summary.unrealized_pnl_pct)} on {formatUSD(summary.cost_basis_usd)} cost
        </Kpi>
        <Kpi label="Holdings value" value={formatUSD(summary.holdings_value_usd)}>
          {positions} {positions === 1 ? "position" : "positions"}
        </Kpi>
        <Kpi label="Cash" value={formatUSD(summary.cash_usd)}>
          {cashShare.toFixed(1)}% of net worth
        </Kpi>
      </dl>
    </Card>
  );
}

export default SummaryStats;
