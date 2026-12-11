import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { formatCompactUSD, formatUSD } from "../../lib/format";
import { Card, CardBody, CardHeader } from "../../ui/Card";
import Skeleton from "../../ui/Skeleton";
import { ALLOCATION_COLORS } from "./allocationColors";
import { slicesFromHoldings } from "./slicesFromHoldings";

function AllocationPanel({ holdings, summary, loading, className }) {
  const slices = summary ? slicesFromHoldings(holdings, summary.cash_usd) : [];
  const colorOf = (i) => ALLOCATION_COLORS[i % ALLOCATION_COLORS.length];

  return (
    <Card className={className}>
      <CardHeader title="Allocation" description="Share of net worth" />
      <CardBody>
        {loading || !summary ? (
          <Skeleton className="h-64" />
        ) : (
          <div className="flex flex-col items-center gap-5 sm:flex-row lg:flex-col 2xl:flex-row">
            <div className="relative size-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={slices}
                    dataKey="valueUSD"
                    nameKey="label"
                    innerRadius="72%"
                    outerRadius="100%"
                    paddingAngle={slices.length > 1 ? 2 : 0}
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {slices.map((s, i) => (
                      <Cell key={s.label} fill={colorOf(i)} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                <div>
                  <p className="text-[11px] text-fg-subtle">Total</p>
                  <p className="num text-sm font-semibold text-fg">
                    {formatCompactUSD(summary.net_worth_usd)}
                  </p>
                </div>
              </div>
            </div>

            <ul className="w-full min-w-0 space-y-2.5">
              {slices.map((s, i) => (
                <li key={s.label} className="flex items-center gap-2 text-sm">
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: colorOf(i) }}
                  />
                  <span className="min-w-12 flex-1 truncate text-fg-muted">
                    {s.label}
                  </span>
                  <span className="num text-xs text-fg-subtle">
                    {formatUSD(s.valueUSD)}
                  </span>
                  <span className="num w-12 text-right text-fg">
                    {s.pct.toFixed(1)}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardBody>
    </Card>
  );
}

export default AllocationPanel;
