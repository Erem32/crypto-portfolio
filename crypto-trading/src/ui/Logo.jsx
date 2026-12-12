import { CandlestickChart } from "lucide-react";
import { cn } from "../lib/cn";

function Logo({ className, compact = false }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="grid size-7 place-items-center rounded-lg bg-accent">
        <CandlestickChart aria-hidden="true" className="size-4 text-white" />
      </span>
      {!compact && (
        <span className="text-sm font-semibold tracking-tight text-fg">
          Crypto<span className="text-fg-muted">Trading</span>
        </span>
      )}
    </span>
  );
}

export default Logo;
