import { CandlestickChart } from "lucide-react";
import { cn } from "../lib/cn";

function Logo({ className, compact = false }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-accent to-[#9b5cff] shadow-[0_0_24px_-4px] shadow-accent/60">
        <CandlestickChart aria-hidden="true" className="size-4.5 text-white" />
      </span>
      {!compact && (
        <span className="text-[15px] font-semibold tracking-tight text-fg">
          Crypto<span className="text-fg-muted">Trading</span>
        </span>
      )}
    </span>
  );
}

export default Logo;
