import { useMemo, useState } from "react";
import { SearchX } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useMarket } from "../../api/useMarket";
import { useAuth } from "../../context/AuthContext";
import BuyModal from "../features/market/BuyModal";
import MarketTable from "../features/market/MarketTable";
import { nextSort, sortCoins } from "../features/market/sortCoins";
import { Card, CardHeader } from "../ui/Card";
import ErrorBanner from "../ui/ErrorBanner";
import SearchCryptocurrencyInput from "../ui/SearchCryptocurrencyInput";
import Skeleton from "../ui/Skeleton";
import { formatDateTime } from "../lib/format";
import { oldPricesFrom } from "../lib/priceAge";

function LiveBadge({ coins }) {
  const from = oldPricesFrom(coins);
  if (from) {
    return (
      <span className="inline-flex items-center rounded-md border border-line bg-canvas px-2 py-1 text-[11px] font-medium text-fg-muted">
        Prices from {formatDateTime(from)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-canvas px-2 py-1 text-[11px] font-medium text-fg-muted">
      <span className="relative flex size-1.5">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-gain opacity-60" />
        <span className="relative inline-flex size-1.5 rounded-full bg-gain" />
      </span>
      Live · 30s
    </span>
  );
}

function MarketPage() {
  const { coins, isLoading, error } = useMarket();
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState({ key: "rank", dir: "asc" });
  const [buying, setBuying] = useState(null);

  const rows = useMemo(() => {
    const ranked = coins.map((coin, i) => ({ ...coin, rank: i + 1 }));
    const q = search.trim().toLowerCase();
    const filtered = q
      ? ranked.filter(
          (c) => c.symbol.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
        )
      : ranked;
    return sortCoins(filtered, sort);
  }, [coins, search, sort]);

  async function handleBought() {
    await refreshUser();
    navigate("/portfolio");
  }

  return (
    <>
      <Card>
        <CardHeader
          title="Coins"
          description={coins.length ? `${coins.length} coins, priced in USD` : "Live prices"}
          action={
            <div className="flex w-full items-center gap-2 sm:w-auto">
              {!error && <LiveBadge coins={coins} />}
              <SearchCryptocurrencyInput
                value={search}
                onChangeValue={setSearch}
                className="flex-1 sm:w-64"
              />
            </div>
          }
        />
        <div>
          {isLoading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 8 }, (_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : error && coins.length === 0 ? (
            <div className="p-4">
              <ErrorBanner message="Market data is temporarily unavailable." />
            </div>
          ) : rows.length === 0 ? (
            <div className="px-4 py-14 text-center">
              <SearchX aria-hidden="true" className="mx-auto size-8 text-fg-subtle" />
              <p className="mt-3 text-sm text-fg">No coins match “{search}”</p>
            </div>
          ) : (
            <MarketTable
              coins={rows}
              sort={sort}
              onSort={(key) => setSort((s) => nextSort(s, key))}
              onBuy={setBuying}
            />
          )}
        </div>
      </Card>

      <BuyModal
        open={Boolean(buying)}
        coin={buying}
        cash={user?.cash_usd ?? 0}
        onClose={() => setBuying(null)}
        onConfirm={handleBought}
      />
    </>
  );
}

export default MarketPage;
