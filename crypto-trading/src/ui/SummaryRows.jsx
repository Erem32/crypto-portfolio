import { cn } from "../lib/cn";

/** Label/value rows for order previews. */
function SummaryRows({ rows }) {
  return (
    <dl className="space-y-2 rounded-lg border border-line bg-canvas/60 p-3 text-sm">
      {rows.map(({ label, value, tone, strong }) => (
        <div key={label} className="flex items-center justify-between gap-4">
          <dt className="text-fg-muted">{label}</dt>
          <dd
            className={cn(
              "num",
              strong ? "font-semibold text-fg" : "text-fg",
              tone === "loss" && "text-loss",
              tone === "gain" && "text-gain"
            )}
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default SummaryRows;
