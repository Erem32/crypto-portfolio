import { cn } from "../lib/cn";

const TONES = {
  neutral: "text-fg",
  gain: "text-gain",
  loss: "text-loss",
  flat: "text-fg",
  positive: "text-gain",
  negative: "text-loss",
};

/** A labelled headline number, such as net worth or cash. */
function Stat({ label, value, sub, tone = "neutral", icon: Icon, className }) {
  return (
    <div className={cn("min-w-0 rounded-xl border border-line bg-surface px-4 py-3.5", className)}>
      <dt className="flex items-center gap-1.5 text-2xs font-medium tracking-wide text-fg-subtle uppercase">
        {Icon && <Icon aria-hidden="true" className="size-3.5" />}
        {label}
      </dt>
      <dd className={cn("num mt-1.5 truncate text-xl font-semibold", TONES[tone])}>
        {value}
      </dd>
      {sub && <dd className="mt-1 text-2xs text-fg-muted">{sub}</dd>}
    </div>
  );
}

export default Stat;
