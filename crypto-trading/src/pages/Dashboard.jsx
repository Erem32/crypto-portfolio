import { usePortfolio } from "../../api/apiPortfolio";
import AllocationPanel from "../features/dashboard/AllocationPanel";
import MarketMovers from "../features/dashboard/MarketMovers";
import PerformancePanel from "../features/dashboard/PerformancePanel";
import PositionsPanel from "../features/dashboard/PositionsPanel";
import RecentTrades from "../features/dashboard/RecentTrades";
import SummaryStats from "../features/dashboard/SummaryStats";
import ErrorBanner from "../ui/ErrorBanner";

function Dashboard() {
  const { holdings, summary, loading, error, reload } = usePortfolio();

  return (
    <div className="space-y-4">
      {error && <ErrorBanner message={error.message} onRetry={reload} />}
      <SummaryStats summary={summary} positions={holdings.length} loading={loading} />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <PerformancePanel />
        <AllocationPanel holdings={holdings} summary={summary} loading={loading} />
        <PositionsPanel holdings={holdings} loading={loading || !summary} />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
          <RecentTrades />
          <MarketMovers />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
