import { cn } from "../lib/cn";

/** A bordered panel. Pages are built from these. */
export function Card({ className, children, ...props }) {
  return (
    <section
      className={cn("min-w-0 rounded-xl border border-line bg-surface", className)}
      {...props}
    >
      {children}
    </section>
  );
}

/** The panel's title row, separated from the content by a line. */
export function CardHeader({ title, description, action, className }) {
  return (
    <header
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3",
        className
      )}
    >
      <div className="min-w-0">
        <h2 className="text-[13px] font-semibold text-fg">{title}</h2>
        {description && (
          <p className="mt-0.5 text-2xs text-fg-subtle">{description}</p>
        )}
      </div>
      {action}
    </header>
  );
}

export function CardBody({ className, children }) {
  return <div className={cn("p-4", className)}>{children}</div>;
}
