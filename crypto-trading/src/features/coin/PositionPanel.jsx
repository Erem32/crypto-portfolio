import { formatPct, formatPrice, formatQty, formatSignedUSD, formatUSD, toneOf } from "../../lib/format";
import { cn } from "../../lib/cn";
import { Card, CardHeader } from "../../ui/Card";

const TONES = { gain: "text-gain", loss: "text-loss", flat: "text-fg" };

/** What the user holds of this coin, valued by the server at the live price. */
function PositionPanel({ symbol, holding, loading }) {
  return (
    <Card>
      <CardHeader title={`Your ${symbol}`} />
      {loading ? (
        <p className="px-4 py-6 text-xs text-fg-subtle">Loading your position…</p>
      ) : !holding ? (
        <p className="px-4 py-6 text-xs text-fg-subtle">
          You don&apos;t hold any {symbol} yet. Buy some to open a position.
        </p>
      ) : (
        <dl className="divide-y divide-line-soft text-[13px]">
          <Row label="Quantity" value={`${formatQty(holding.quantity)} ${symbol}`} />
          <Row label="Average cost" value={formatPrice(holding.avg_cost_usd)} />
          <Row label="Market value" value={formatUSD(holding.market_value_usd)} strong />
          <Row
            label="Unrealised P&L"
            value={`${formatSignedUSD(holding.unrealized_pnl_usd)} (${formatPct(holding.unrealized_pnl_pct)})`}
            className={TONES[toneOf(holding.unrealized_pnl_usd)]}
          />
        </dl>
      )}
    </Card>
  );
}

function Row({ label, value, strong, className }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-2.5">
      <dt className="text-fg-muted">{label}</dt>
      <dd className={cn("num text-right", strong ? "font-semibold text-fg" : "text-fg", className)}>
        {value}
      </dd>
    </div>
  );
}

export default PositionPanel;
