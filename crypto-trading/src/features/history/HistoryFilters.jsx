import { RotateCcw } from "lucide-react";
import { cn } from "../../lib/cn";
import { Button } from "../../ui/Button";
import { inputClasses } from "../../ui/Field";

const SIDES = [
  { value: "", label: "All" },
  { value: "BUY", label: "Buy" },
  { value: "SELL", label: "Sell" },
];

const compactInput = cn(inputClasses, "h-8! text-xs!");

function Label({ htmlFor, children }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-2xs font-medium tracking-wide text-fg-subtle uppercase">
      {children}
    </label>
  );
}

/** Coin, side and date range for the trade history. */
function HistoryFilters({ filters, symbols, onChange, onReset }) {
  const active = filters.symbol || filters.side || filters.dateFrom || filters.dateTo;

  return (
    <div className="flex flex-wrap items-end gap-3 border-b border-line px-4 py-3">
      <div className="w-32">
        <Label htmlFor="history-coin">Coin</Label>
        <select
          id="history-coin"
          className={compactInput}
          value={filters.symbol}
          onChange={(e) => onChange({ symbol: e.target.value })}
        >
          <option value="">All coins</option>
          {symbols.map((symbol) => (
            <option key={symbol} value={symbol}>
              {symbol}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span id="history-side" className="mb-1 block text-2xs font-medium tracking-wide text-fg-subtle uppercase">
          Side
        </span>
        <div
          role="radiogroup"
          aria-labelledby="history-side"
          className="inline-flex h-8 gap-0.5 rounded-lg border border-line bg-canvas p-0.5"
        >
          {SIDES.map(({ value, label }) => (
            <button
              key={label}
              type="button"
              role="radio"
              aria-checked={filters.side === value}
              onClick={() => onChange({ side: value })}
              className={cn(
                "rounded-md px-3 text-xs font-medium transition-colors",
                filters.side === value ? "bg-surface-3 text-fg" : "text-fg-subtle hover:text-fg-muted"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="w-36">
        <Label htmlFor="history-from">From</Label>
        <input
          id="history-from"
          type="date"
          className={cn(compactInput, "[color-scheme:dark]")}
          value={filters.dateFrom}
          max={filters.dateTo || undefined}
          onChange={(e) => onChange({ dateFrom: e.target.value })}
        />
      </div>

      <div className="w-36">
        <Label htmlFor="history-to">To</Label>
        <input
          id="history-to"
          type="date"
          className={cn(compactInput, "[color-scheme:dark]")}
          value={filters.dateTo}
          min={filters.dateFrom || undefined}
          onChange={(e) => onChange({ dateTo: e.target.value })}
        />
      </div>

      {active && (
        <Button size="sm" variant="ghost" onClick={onReset}>
          <RotateCcw aria-hidden="true" className="size-3.5" />
          Reset
        </Button>
      )}
    </div>
  );
}

export default HistoryFilters;
