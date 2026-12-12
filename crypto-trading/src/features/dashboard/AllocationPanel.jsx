import { formatUSD } from "../../lib/format";
import { Card, CardBody, CardHeader } from "../../ui/Card";
import Skeleton from "../../ui/Skeleton";
import { ALLOCATION_COLORS } from "./allocationColors";
import { slicesFromHoldings } from "./slicesFromHoldings";

/** Share of net worth per coin and cash, as one stacked bar and a list. */
function AllocationPanel({ holdings, summary, loading, className }) {
  const slices = summary ? slicesFromHoldings(holdings, summary.cash_usd) : [];
  const colorOf = (i) => ALLOCATION_COLORS[i % ALLOCATION_COLORS.length];

  return (
    <Card className={className}>
      <CardHeader title="Allocation" description="Share of net worth" />
      <CardBody>
        {loading || !summary ? (
          <Skeleton className="h-48" />
        ) : slices.length === 0 ? (
          <p className="py-10 text-center text-xs text-fg-subtle">Nothing to show yet.</p>
        ) : (
          <>
            <div
              role="img"
              aria-label={slices.map((s) => `${s.label} ${s.pct.toFixed(1)}%`).join(", ")}
              className="mb-4 flex h-2.5 gap-0.5 overflow-hidden rounded-sm"
            >
              {slices.map((s, i) => (
                <span
                  key={s.label}
                  className="h-full min-w-0.5"
                  style={{ width: `${s.pct}%`, backgroundColor: colorOf(i) }}
                />
              ))}
            </div>
            <ul className="divide-y divide-line-soft">
              {slices.map((s, i) => (
                <li key={s.label} className="flex h-9 items-center gap-2.5 text-[13px]">
                  <span
                    aria-hidden="true"
                    className="size-2 shrink-0 rounded-sm"
                    style={{ backgroundColor: colorOf(i) }}
                  />
                  <span className="min-w-0 flex-1 truncate font-medium text-fg">{s.label}</span>
                  <span className="num text-xs text-fg-muted">{formatUSD(s.valueUSD)}</span>
                  <span className="num w-14 text-right text-fg">{s.pct.toFixed(1)}%</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </CardBody>
    </Card>
  );
}

export default AllocationPanel;
