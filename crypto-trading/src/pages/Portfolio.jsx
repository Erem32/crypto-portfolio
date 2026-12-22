import { useState } from "react";
import { Wallet } from "lucide-react";
import { usePortfolio } from "../../api/apiPortfolio";
import { sellCoin } from "../../api/apiOrders";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import HoldingsTable from "../features/portfolio/HoldingsTable";
import SellModal from "../features/portfolio/SellModal";
import { formatSignedUSD, formatUSD, toneOf } from "../lib/format";
import { ButtonLink } from "../ui/Button";
import { Card, CardHeader } from "../ui/Card";
import Change from "../ui/Change";
import ErrorBanner from "../ui/ErrorBanner";
import { Kpi, KpiStrip } from "../ui/KpiStrip";
import Skeleton from "../ui/Skeleton";

const SMALL_POSITION_USD = 10;

function Portfolio() {
  const { refreshUser } = useAuth();
  const { hideSmallPositions, showPortfolioSummary } = useSettings();
  const { holdings, summary, loading, error, reload } = usePortfolio();
  const [selling, setSelling] = useState(null);
  const [sellError, setSellError] = useState("");

  async function handleSell({ qty, symbol }) {
    setSellError("");
    try {
      await sellCoin({ symbol, quantity: qty });
      await Promise.all([reload(), refreshUser()]);
    } catch (err) {
      setSellError(err.message || "Failed to sell.");
    }
  }

  const visible = hideSmallPositions
    ? holdings.filter((h) => h.market_value_usd >= SMALL_POSITION_USD)
    : holdings;

  const largest = visible.reduce(
    (best, h) => (!best || h.market_value_usd > best.market_value_usd ? h : best),
    null
  );
  const largestShare =
    largest && summary?.holdings_value_usd > 0
      ? (largest.market_value_usd / summary.holdings_value_usd) * 100
      : null;

  return (
    <div className="space-y-4">
      {error && <ErrorBanner message={error.message} onRetry={reload} />}
      {sellError && <ErrorBanner message={sellError} />}

      {loading || !summary ? (
        <Skeleton className="h-[86px] rounded-xl" />
      ) : (
        <KpiStrip>
          <Kpi label="Holdings value" value={formatUSD(summary.holdings_value_usd)}>
            {holdings.length} {holdings.length === 1 ? "position" : "positions"}
          </Kpi>
          <Kpi label="Cost basis" value={formatUSD(summary.cost_basis_usd)}>
            What you paid for them
          </Kpi>
          <Kpi
            label="Unrealised P&L"
            tone={toneOf(summary.unrealized_pnl_usd)}
            value={formatSignedUSD(summary.unrealized_pnl_usd)}
          >
            <Change value={summary.unrealized_pnl_pct} className="text-2xs" />
          </Kpi>
          <Kpi
            label="24h change"
            tone={toneOf(summary.change_24h_usd)}
            value={formatSignedUSD(summary.change_24h_usd)}
          >
            <Change value={summary.change_24h_pct} className="text-2xs" />
          </Kpi>
        </KpiStrip>
      )}

      <Card>
        <CardHeader
          title="Holdings"
          description={
            showPortfolioSummary && largest && largestShare !== null
              ? `Largest position: ${largest.symbol}, ${largestShare.toFixed(1)}% of holdings`
              : "Valued at live market prices"
          }
        />
        <div>
          {loading || !summary ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div className="px-4 py-14 text-center">
              <Wallet aria-hidden="true" className="mx-auto size-8 text-fg-subtle" />
              <p className="mt-3 text-sm text-fg">
                {holdings.length === 0
                  ? "No coins yet"
                  : "All positions are under $10 and hidden"}
              </p>
              <p className="mt-1 text-xs text-fg-muted">
                {holdings.length === 0
                  ? "Buy your first coin on the market page."
                  : "You can show them again under Preferences on the Account page."}
              </p>
              <ButtonLink
                to={holdings.length === 0 ? "/market" : "/account"}
                size="sm"
                className="mt-4"
              >
                {holdings.length === 0 ? "Go to market" : "Open preferences"}
              </ButtonLink>
            </div>
          ) : (
            <HoldingsTable holdings={visible} onSell={setSelling} />
          )}
        </div>
      </Card>

      <SellModal
        open={Boolean(selling)}
        holding={selling}
        onClose={() => setSelling(null)}
        onConfirm={handleSell}
      />
    </div>
  );
}

export default Portfolio;
