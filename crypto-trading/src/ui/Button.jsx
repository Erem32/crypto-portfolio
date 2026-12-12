import { Link } from "react-router-dom";
import { cn } from "../lib/cn";

const VARIANTS = {
  primary: "bg-accent text-white hover:bg-accent-strong",
  secondary:
    "border border-line-strong bg-surface-2 text-fg hover:bg-surface-3 hover:border-fg-subtle",
  ghost: "text-fg-muted hover:bg-surface-2 hover:text-fg",
  gain: "bg-gain text-canvas hover:brightness-110",
  loss: "bg-loss text-white hover:brightness-110",
};

const SIZES = {
  xs: "h-7 gap-1 rounded-md px-2.5 text-xs",
  sm: "h-8 gap-1.5 rounded-md px-3 text-xs",
  md: "h-9 gap-2 rounded-lg px-4 text-sm",
  lg: "h-11 gap-2 rounded-lg px-6 text-sm",
};

export function buttonClasses({ variant = "primary", size = "md", className }) {
  return cn(
    "inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap transition-[background-color,border-color,color,filter] duration-150 disabled:pointer-events-none disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    className
  );
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, className })}
      {...props}
    />
  );
}

export function ButtonLink({ variant, size, className, ...props }) {
  return (
    <Link className={buttonClasses({ variant, size, className })} {...props} />
  );
}
