import {
  History,
  LayoutDashboard,
  LineChart,
  Settings,
  UserRound,
  Wallet,
} from "lucide-react";

export const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/market", label: "Market", icon: LineChart },
  { to: "/portfolio", label: "Portfolio", icon: Wallet },
  { to: "/history", label: "History", icon: History },
  { to: "/account", label: "Account", icon: UserRound },
  { to: "/settings", label: "Settings", icon: Settings },
];

/** The page title for a top-level page; detail pages render their own. */
export function titleForPath(pathname) {
  return NAV_ITEMS.find((item) => pathname === item.to)?.label ?? "";
}
