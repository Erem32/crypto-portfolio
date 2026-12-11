import { usePortfolio } from "../../../api/apiPortfolio";
import { formatSignedUSD, formatUSD, toneOf } from "../../lib/format";
import Change from "../../ui/Change";
import Skeleton from "../../ui/Skeleton";
import Stat from "../../ui/Stat";

// Every account starts with this much simulated cash (see the backend).
const STARTING_CAPITAL = 10_000;

function AccountPerformanceStats({ transactions }) {
  const { summary, loading } = usePortfolio({ refresh: false });

  if (loading || !summary) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-[106px] rounded-xl" />
        ))}
      </div>
    );
  }

  const totalReturn = summary.net_worth_usd - STARTING_CAPITAL;
  const volume = transactions.reduce((sum, t) => sum + t.total_value_usd, 0);

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      <Stat label="Starting capital" value={formatUSD(STARTING_CAPITAL)} />
      <Stat label="Net worth" value={formatUSD(summary.net_worth_usd)} />
      <Stat
        label="Total return"
        tone={toneOf(totalReturn)}
        value={formatSignedUSD(totalReturn)}
        sub={<Change value={(totalReturn / STARTING_CAPITAL) * 100} />}
      />
      <Stat
        label="Recent trades"
        value={transactions.length.toString()}
        sub={<span className="num">{formatUSD(volume)} volume</span>}
      />
    </dl>
  );
}

export default AccountPerformanceStats;
