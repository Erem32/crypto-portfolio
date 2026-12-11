import Stat from "../../ui/Stat";
import { formatUSD } from "../../lib/format";

function PortfolioHeader({ totalValue, change24hPct, cash }) {
  const totalValueHoldingsUSD = formatUSD(totalValue);

  const totalValueCashAndHoldings = cash + totalValue;
  const formattedCash = formatUSD(cash);

  const roundedChange = Number.isFinite(change24hPct)
    ? change24hPct.toFixed(2)
    : "0.00";

  const changeWithSign =
    change24hPct > 0 ? `+${roundedChange}%` : `${roundedChange}%`;

  const changeTone = change24hPct >= 0 ? "positive" : "negative";
  return (
    <header className="mb-6">
      <dl className="grid flex-1 grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label="Total value"
          value={formatUSD(totalValueCashAndHoldings)}
        />
        <Stat
          label="Total holdings value"
          value={`${totalValueHoldingsUSD}`}
        />
        <Stat label="24h change" value={changeWithSign} tone={changeTone} />

        <Stat label="Cash balance" value={formattedCash} />
      </dl>
    </header>
  );
}

export default PortfolioHeader;
