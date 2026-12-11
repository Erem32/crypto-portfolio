import { Link, NavLink } from "react-router-dom";
import { cn } from "../lib/cn";
import Logo from "./Logo";
import { NAV_ITEMS } from "./navItems";

/** Left navigation, shown from the lg breakpoint up. */
function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-surface/60 backdrop-blur lg:flex">
      <Link to="/dashboard" className="flex h-16 items-center px-5">
        <Logo />
      </Link>
      <nav aria-label="Main" className="flex-1 px-3 py-4">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  cn(
                    "group relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent-soft text-fg"
                      : "text-fg-muted hover:bg-surface-2 hover:text-fg"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-accent"
                      />
                    )}
                    <Icon
                      aria-hidden="true"
                      className={cn(
                        "size-4.5",
                        isActive ? "text-accent-strong" : "text-fg-subtle group-hover:text-fg-muted"
                      )}
                    />
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <p className="px-5 pb-5 text-[11px] leading-relaxed text-fg-subtle">
        Simulated trading with live market prices. No real money involved.
      </p>
    </aside>
  );
}

export default Sidebar;
