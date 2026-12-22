import { useState } from "react";
import { cn } from "../lib/cn";

/** Coin logo with a lettered fallback when the image is missing or broken. */
function CoinIcon({ src, symbol, className = "size-8" }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "grid shrink-0 place-items-center rounded-full bg-surface-3 text-[10px] font-semibold text-fg-muted",
          className
        )}
      >
        {symbol?.slice(0, 1)}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setBroken(true)}
      className={cn("shrink-0 rounded-full bg-surface-3", className)}
    />
  );
}

export default CoinIcon;
