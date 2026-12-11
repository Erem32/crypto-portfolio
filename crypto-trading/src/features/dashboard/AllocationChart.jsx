import { ALLOCATION_COLORS } from "./allocationColors";
// components/dashboard/AllocationChart.jsx
import { slicesFromHoldings } from "./slicesFromHoldings";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";


function AllocationChart({ holdings = [], cashUSD = 0, heightClass = "h-56" }) {
  const slices = slicesFromHoldings(holdings, cashUSD, 5);

  const data = Array.isArray(slices)
    ? slices.map((s) => ({ name: s.label, value: Number(s.pct) }))
    : [];

  const empty = data.length === 0;

  return (
    <div
      role="region"
      aria-label="Allocation chart"
      className={`w-full ${heightClass}`}
    >
      {empty ? (
        <div className="h-full w-full rounded-xl bg-surface-2" />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="60%"
              outerRadius="80%"
              paddingAngle={1}
              isAnimationActive={false}
            >
              {data.map((_, i) => (
                <Cell
                  key={i}
                  fill={ALLOCATION_COLORS[i % ALLOCATION_COLORS.length]}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default AllocationChart;
