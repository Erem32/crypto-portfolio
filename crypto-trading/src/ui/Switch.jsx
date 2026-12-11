import { cn } from "../lib/cn";

/** An on/off toggle, announced to screen readers as a switch. */
function Switch({ id, checked, onChange, labelledBy, describedBy }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors",
        checked ? "border-accent bg-accent" : "border-line-strong bg-surface-3"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-block size-4.5 rounded-full bg-white shadow transition-transform",
          checked ? "translate-x-5.5" : "translate-x-0.5"
        )}
      />
    </button>
  );
}

export default Switch;
