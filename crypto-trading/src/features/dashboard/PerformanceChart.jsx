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
import { formatCompactUSD, formatUSD } from "../../lib/format";

const formatDay = (ms) =>
  new Date(ms).toLocaleDateString(undefined, { month: "short", day: "numeric" });

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { t, y } = payload[0].payload;
  return (
    <div className="rounded-lg border border-line-strong bg-surface-2 px-3 py-2 shadow-xl shadow-black/40">
      <p className="text-[11px] text-fg-muted">{formatDay(t)}</p>
      <p className="num text-sm font-semibold text-fg">{formatUSD(y)}</p>
    </div>
  );
}

/** Net worth over time; green when the period ends higher, red otherwise. */
function PerformanceChart({ points }) {
  const gradientId = useId();
  const rising = points[points.length - 1].y >= points[0].y;
  const color = rising ? "var(--color-gain)" : "var(--color-loss)";

  return (
    <div role="img" aria-label="Net worth over time" className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--color-line)" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="t"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            tickFormatter={formatDay}
            tick={{ fill: "var(--color-fg-subtle)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            minTickGap={32}
          />
          <YAxis
            dataKey="y"
            domain={["auto", "auto"]}
            tickFormatter={formatCompactUSD}
            tick={{ fill: "var(--color-fg-subtle)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={64}
          />
          <Tooltip
            content={<ChartTooltip />}
            cursor={{ stroke: "var(--color-line-strong)" }}
          />
          <Area
            type="monotone"
            dataKey="y"
            stroke={color}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            isAnimationActive={false}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0, fill: color }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default PerformanceChart;
