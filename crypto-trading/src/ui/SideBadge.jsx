import { cn } from "../lib/cn";

/** "BUY" in green or "SELL" in red, for trade lists. */
function SideBadge({ side }) {
  return (
    <span
      className={cn(
        "inline-block rounded px-1.5 py-0.5 text-2xs font-semibold",
        side === "BUY" ? "bg-gain-soft text-gain" : "bg-loss-soft text-loss"
      )}
    >
      {side}
    </span>
  );
}

export default SideBadge;
