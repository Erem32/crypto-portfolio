import { cn } from "../lib/cn";
import { Card } from "./Card";

const TONES = { gain: "text-gain", loss: "text-loss", flat: "text-fg" };

/** Headline numbers side by side in one divided panel. */
export function KpiStrip({ children }) {
  return (
    <Card className="overflow-hidden">
      <dl className="grid grid-cols-2 gap-px bg-line-soft lg:grid-cols-4">{children}</dl>
    </Card>
  );
}

/** One labelled number in a KpiStrip, with an optional detail line. */
export function Kpi({ label, value, tone = "flat", children }) {
  return (
    <div className="min-w-0 bg-surface px-4 py-3.5 sm:px-5">
      <dt className="text-2xs font-medium tracking-wide text-fg-subtle uppercase">{label}</dt>
      <dd className={cn("num mt-1.5 truncate text-xl font-semibold sm:text-[22px]", TONES[tone])}>
        {value}
      </dd>
      {children && <dd className="num mt-1 truncate text-2xs text-fg-muted">{children}</dd>}
    </div>
  );
}
