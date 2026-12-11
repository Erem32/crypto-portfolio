import { formatChange24h, formatUSD } from "../../lib/format";
import Stat from "../../ui/Stat";

function DashboardHeader({ change24hPct, totalValue, cash }) {
  const { changeWithSign, changeTone } = formatChange24h(change24hPct);
  return (
    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
      <Stat label="Total value" value={formatUSD(totalValue)} />
      <Stat label="24h change" value={changeWithSign} tone={changeTone} />
      <Stat label="Cash" value={formatUSD(cash)} />
    </dl>
  );
}

export default DashboardHeader;
