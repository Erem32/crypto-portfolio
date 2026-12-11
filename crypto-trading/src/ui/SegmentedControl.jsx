import { cn } from "../lib/cn";

/** A small group of mutually exclusive options, such as chart periods. */
function SegmentedControl({ options, value, onChange, label }) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex rounded-lg border border-line bg-canvas p-0.5"
    >
      {options.map((option) => {
        const selected = option === value;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option)}
            className={cn(
              "h-7 rounded-md px-2.5 text-xs font-medium transition-colors",
              selected
                ? "bg-surface-3 text-fg shadow-[0_0_0_1px_var(--color-line-strong)_inset]"
                : "text-fg-subtle hover:text-fg-muted"
            )}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedControl;
