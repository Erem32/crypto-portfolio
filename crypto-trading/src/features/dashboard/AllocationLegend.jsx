import { ALLOCATION_COLORS } from "./allocationColors";

export default function AllocationLegend({ slices = [] }) {
  return (
    <ul className="space-y-2">
      {slices.map((s, i) => (
        <li key={s.label} className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className="inline-block size-2.5 rounded-full"
              style={{
                backgroundColor:
                  ALLOCATION_COLORS[i % ALLOCATION_COLORS.length],
              }}
              aria-hidden
            />
            <span className="text-sm text-fg-muted">{s.label}</span>
          </div>
          <span className="text-sm num text-fg-muted">
            {s.pct.toFixed(1)}%
          </span>
        </li>
      ))}
    </ul>
  );
}
