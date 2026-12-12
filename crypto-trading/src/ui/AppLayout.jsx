import { Outlet, useLocation } from "react-router";
import BottomNav from "./BottomNav";
import TopNav from "./TopNav";
import { titleForPath } from "./navItems";

function AppLayout() {
  const { pathname } = useLocation();
  const title = titleForPath(pathname);
  return (
    <div className="flex min-h-dvh flex-col">
      <TopNav />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-5 pb-24 sm:px-5 lg:pb-10">
        {title && <h1 className="mb-4 text-lg font-semibold text-fg">{title}</h1>}
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}

export default AppLayout;
