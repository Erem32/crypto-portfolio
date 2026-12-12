import { usePortfolio } from "../../api/apiPortfolio";
import AllocationPanel from "../features/dashboard/AllocationPanel";
import MarketMovers from "../features/dashboard/MarketMovers";
import PerformancePanel from "../features/dashboard/PerformancePanel";
import PositionsPanel from "../features/dashboard/PositionsPanel";
import SummaryStats from "../features/dashboard/SummaryStats";
import ErrorBanner from "../ui/ErrorBanner";

function Dashboard() {
  const { holdings, summary, loading, error, reload } = usePortfolio();

  return (
    <div className="space-y-4 lg:space-y-6">
      {error && <ErrorBanner message={error.message} onRetry={reload} />}
      <SummaryStats summary={summary} loading={loading} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
        <PerformancePanel className="lg:col-span-8" />
        <AllocationPanel
          className="lg:col-span-4"
          holdings={holdings}
          summary={summary}
          loading={loading}
        />
        <PositionsPanel className="lg:col-span-7" holdings={holdings} loading={loading} />
        <MarketMovers className="lg:col-span-5" />
      </div>
    </div>
  );
}

export default Dashboard;
