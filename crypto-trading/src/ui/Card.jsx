import { cn } from "../lib/cn";

export function Card({ className, children, ...props }) {
  return (
    <section
      className={cn(
        "rounded-xl border border-line bg-surface shadow-[0_1px_0_0_rgb(255_255_255/0.03)_inset]",
        className
      )}
      {...props}
    >
      {children}
    </section>
  );
}

export function CardHeader({ title, description, action, className }) {
  return (
    <header
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 px-4 pt-4 sm:px-5",
        className
      )}
    >
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-fg">{title}</h2>
        {description && (
          <p className="mt-0.5 text-xs text-fg-muted">{description}</p>
        )}
      </div>
      {action}
    </header>
  );
}

export function CardBody({ className, children }) {
  return <div className={cn("p-4 sm:p-5", className)}>{children}</div>;
}
