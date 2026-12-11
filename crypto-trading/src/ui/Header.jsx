import { Link, useLocation } from "react-router-dom";
import HeaderProfile from "./HeaderProfile";
import Logo from "./Logo";
import { titleForPath } from "./navItems";

function Header() {
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-line bg-canvas/80 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <Link to="/dashboard" className="lg:hidden" aria-label="Dashboard">
          <Logo compact />
        </Link>
        <h1 className="truncate text-base font-semibold text-fg sm:text-lg">
          {titleForPath(pathname)}
        </h1>
      </div>
      <HeaderProfile />
    </header>
  );
}

export default Header;
