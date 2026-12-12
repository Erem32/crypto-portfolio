import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { cn } from "../lib/cn";

/** A dense data table. Wide tables scroll sideways instead of clipping. */
export function Table({ className, children }) {
  return (
    <div className="overflow-x-auto">
      <table className={cn("w-full border-collapse text-[13px]", className)}>
        {children}
      </table>
    </div>
  );
}

export function Th({ className, align = "left", children, ...props }) {
  return (
    <th
      scope="col"
      className={cn(
        "h-9 border-b border-line px-2 sm:px-3 text-2xs font-medium tracking-wide whitespace-nowrap text-fg-subtle uppercase first:pl-4 last:pr-4",
        align === "right" ? "text-right" : "text-left",
        className
      )}
      {...props}
    >
      {children}
    </th>
  );
}

/** A header cell that sorts the table when clicked. */
export function SortableTh({ label, sortKey, sort, onSort, align, className }) {
  const active = sort.key === sortKey;
  const Icon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <Th
      align={align}
      className={className}
      aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn(
          "inline-flex items-center gap-1 uppercase hover:text-fg",
          active && "text-fg-muted"
        )}
      >
        {label}
        <Icon aria-hidden="true" className="size-3" />
      </button>
    </Th>
  );
}

export function Td({ className, align = "left", children, ...props }) {
  return (
    <td
      className={cn(
        "h-11 border-b border-line-soft px-2 sm:px-3 whitespace-nowrap first:pl-4 last:pr-4",
        align === "right" && "text-right",
        className
      )}
      {...props}
    >
      {children}
    </td>
  );
}

export function Tr({ className, children, ...props }) {
  return (
    <tr
      className={cn("transition-colors last:[&>td]:border-b-0 hover:bg-surface-2/60", className)}
      {...props}
    >
      {children}
    </tr>
  );
}
