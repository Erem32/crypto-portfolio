import { useEffect, useState } from "react";
import { usePortfolioWithPrices } from "../../../api/usePortfolioWithPrices";
import { getRecentTransactions } from "../../../api/apiTransactions";
import Stat from "../../ui/Stat";
import { formatUSD } from "../../lib/format";
function AccountPerformanceStats({ user }) {
  const { totalValue: portfolioValue = 0 } = usePortfolioWithPrices();
  const cash = user?.cash_usd ?? 0;
  const netWorth = cash + portfolioValue;

  const STARTING_CAPITAL = 10000;
  const profit = netWorth - STARTING_CAPITAL;
  const profitTone =
    profit > 0 ? "positive" : profit < 0 ? "negative" : "neutral";

  const [tradeStats, setTradeStats] = useState({
    totalVolume: 0,
    tradeCount: 0,
  });

  useEffect(() => {
    async function loadTradeStats() {
      try {
        const tx = await getRecentTransactions(100);
        const totalVolume = tx.reduce(
          (sum, t) => sum + (t.total_value_usd ?? 0),
          0
        );
        setTradeStats({
          totalVolume,
          tradeCount: tx.length,
        });
      } catch (err) {
        console.error("Failed to load trade stats", err);
      }
    }

    if (user) {
      loadTradeStats();
    }
  }, [user]);

  return (
    <section>
      <h2 className="text-sm font-semibold text-fg mb-2">
        Account performance
      </h2>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <Stat
          label="Starting capital"
          value={`${formatUSD(STARTING_CAPITAL)}`}
        />

        <Stat label="Current net worth" value={`${formatUSD(netWorth)}`} />

        <Stat
          label="Total profit"
          tone={profitTone}
          value={`${profit >= 0 ? "+" : "-"}${formatUSD(Math.abs(profit))}`}
        />

        <Stat
          label="Total trade volume"
          value={`${formatUSD(tradeStats.totalVolume)}`}
        />

        <Stat
          label="Total trades"
          value={tradeStats.tradeCount.toString()}
        />
      </dl>
    </section>
  );
}

export default AccountPerformanceStats;
