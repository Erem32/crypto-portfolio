import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "../lib/cn";
import { formatPct, toneOf } from "../lib/format";

const TONES = {
  gain: "text-gain",
  loss: "text-loss",
  flat: "text-fg-muted",
};

const PILL_TONES = {
  gain: "bg-gain-soft text-gain",
  loss: "bg-loss-soft text-loss",
  flat: "bg-surface-2 text-fg-muted",
};

/** A signed percentage coloured green or red, with an arrow. */
function Change({ value, pill = false, className }) {
  const tone = toneOf(value);
  const Icon = tone === "loss" ? ArrowDownRight : ArrowUpRight;
  return (
    <span
      className={cn(
        "num inline-flex items-center gap-0.5 font-medium",
        pill ? `rounded-md px-1.5 py-0.5 text-xs ${PILL_TONES[tone]}` : TONES[tone],
        className
      )}
    >
      {tone !== "flat" && <Icon aria-hidden="true" className="size-3.5" />}
      {formatPct(value)}
    </span>
  );
}

export default Change;
