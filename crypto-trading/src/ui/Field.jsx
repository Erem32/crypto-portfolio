import { forwardRef } from "react";
import { cn } from "../lib/cn";

export const inputClasses =
  "h-10 w-full rounded-lg border border-line-strong bg-canvas px-3 text-sm text-fg placeholder:text-fg-subtle transition-colors hover:border-fg-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 disabled:opacity-60 aria-[invalid=true]:border-loss";

/** A label, an input and an optional hint or error underneath. */
export const Field = forwardRef(function Field(
  { id, label, hint, error, trailing, className, ...props },
  ref
) {
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-fg-muted">
          {label}
        </label>
        {trailing}
      </div>
      <input
        ref={ref}
        id={id}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        className={inputClasses}
        {...props}
      />
      {(error || hint) && (
        <p
          id={`${id}-note`}
          className={cn("mt-1.5 text-xs", error ? "text-loss" : "text-fg-subtle")}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
});
