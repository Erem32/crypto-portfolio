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
    <div
      className={cn(
        "rounded-xl border border-line bg-surface p-4 sm:p-5",
        className
      )}
    >
      <dt className="flex items-center gap-2 text-xs font-medium text-fg-muted">
        {Icon && <Icon aria-hidden="true" className="size-4 text-fg-subtle" />}
        {label}
      </dt>
      <dd
        className={cn(
          "num mt-2 truncate text-xl font-semibold sm:text-2xl",
          TONES[tone]
        )}
      >
        {value}
      </dd>
      {sub && <dd className="mt-1 text-xs text-fg-muted">{sub}</dd>}
    </div>
  );
}

export default Stat;
