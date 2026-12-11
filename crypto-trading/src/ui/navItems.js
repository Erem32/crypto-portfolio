import {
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
  { to: "/account", label: "Account", icon: UserRound },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function titleForPath(pathname) {
  return NAV_ITEMS.find((item) => pathname.startsWith(item.to))?.label ?? "";
}
