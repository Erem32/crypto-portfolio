// Dashboard.jsx
import { usePortfolioWithPrices } from "../../api/usePortfolioWithPrices";
import { useAuth } from "../../context/AuthContext";
import DashboardHeader from "../features/dashboard/DashboardHeader";
import PerformanceAndAllocation from "../features/dashboard/PerformanceAndAllocation";

function Dashboard() {
  const { holdings, totalValue, change24hPct } = usePortfolioWithPrices();
  const { user } = useAuth();

  const cash = user?.cash_usd ?? 0;
  const totalCashAndHoldingsValue = totalValue + cash;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-4">
      <DashboardHeader
        totalValue={totalCashAndHoldingsValue}
        change24hPct={change24hPct}
        cash={cash}
      />
      <PerformanceAndAllocation holdings={holdings} cash_usd={cash} />
    </main>
  );
}

export default Dashboard;
