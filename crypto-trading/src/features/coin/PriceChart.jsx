import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  formatDateTime,
  formatPrice,
  formatShortDate,
  formatTime,
} from "../../lib/format";
import { chartTicks } from "./chartTicks";

const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "2-digit" });

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { t, price } = payload[0].payload;
  return (
    <div className="rounded-lg border border-line-strong bg-surface-2 px-3 py-2 shadow-xl shadow-black/40">
      <p className="text-2xs text-fg-muted">{formatDateTime(t)}</p>
      <p className="num text-sm font-semibold text-fg">{formatPrice(price)}</p>
    </div>
  );
}

/** A coin's price over the chosen range, with a crosshair on hover. */
function PriceChart({ points, range, symbol }) {
  const gradientId = useId();
  const rising = points[points.length - 1].price >= points[0].price;
  const color = rising ? "var(--color-gain)" : "var(--color-loss)";
  const tickFormatter =
    range === "1d" ? formatTime : range === "1y" ? (t) => monthYear.format(t) : formatShortDate;
  const ticks = chartTicks(range, points[0].t, points[points.length - 1].t);

  return (
    <div role="img" aria-label={`${symbol} price over time`} className="h-72 w-full sm:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--color-line)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="t"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            ticks={ticks}
            tickFormatter={tickFormatter}
            tick={{ fill: "var(--color-fg-subtle)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis
            dataKey="price"
            orientation="right"
            domain={["auto", "auto"]}
            tickFormatter={formatPrice}
            tick={{ fill: "var(--color-fg-subtle)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={76}
          />
          <Tooltip
            content={<ChartTooltip />}
            cursor={{ stroke: "var(--color-fg-subtle)", strokeDasharray: "3 3" }}
          />
          <Area
            type="monotone"
            dataKey="price"
            stroke={color}
            strokeWidth={1.75}
            fill={`url(#${gradientId})`}
            isAnimationActive={false}
            dot={false}
            activeDot={{ r: 3.5, strokeWidth: 0, fill: color }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default PriceChart;
