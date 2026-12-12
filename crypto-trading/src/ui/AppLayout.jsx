import { Suspense } from "react";
import { Outlet, useLocation } from "react-router";
import BottomNav from "./BottomNav";
import Skeleton from "./Skeleton";
import TopNav from "./TopNav";
import { titleForPath } from "./navItems";

/** Shown inside the layout while a page's code is downloading. */
function PageFallback() {
  return (
    <div role="status" aria-label="Loading page" className="space-y-4">
      <Skeleton className="h-[86px] rounded-xl" />
      <Skeleton className="h-80 rounded-xl" />
    </div>
  );
}

function AppLayout() {
  const { pathname } = useLocation();
  const title = titleForPath(pathname);
  return (
    <div className="flex min-h-dvh flex-col">
      <TopNav />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-5 pb-24 sm:px-5 lg:pb-10">
        {title && <h1 className="mb-4 text-lg font-semibold text-fg">{title}</h1>}
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <BottomNav />
    </div>
  );
}

export default AppLayout;
