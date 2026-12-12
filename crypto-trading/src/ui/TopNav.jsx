import { Link, NavLink } from "react-router-dom";
import { useMarket } from "../../api/useMarket";
import { cn } from "../lib/cn";
import HeaderProfile from "./HeaderProfile";
import Logo from "./Logo";
import PriceTicker from "./PriceTicker";
import { NAV_ITEMS } from "./navItems";

/**
 * The app's top bar: logo, main navigation (from lg up; phones use the
 * bottom tab bar), the profile menu, and a slim live price ticker.
 */
function TopNav() {
  const { coins } = useMarket();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-canvas/95 backdrop-blur">
      <div className="flex h-12 items-center gap-6 border-b border-line bg-surface/40 px-4 sm:px-5">
        <Link to="/dashboard" aria-label="Dashboard" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden h-full lg:block">
          <ul className="flex h-full">
            {NAV_ITEMS.map(({ to, label }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    cn(
                      "flex h-12 items-center px-3 text-[13px] font-medium transition-colors",
                      isActive
                        ? "text-fg shadow-[inset_0_-2px_0_var(--color-accent)]"
                        : "text-fg-muted hover:text-fg"
                    )
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto">
          <HeaderProfile />
        </div>
      </div>
      <PriceTicker coins={coins} compact />
    </header>
  );
}

export default TopNav;
