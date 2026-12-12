import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Download, History as HistoryIcon } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { downloadTransactionsCsv, getTransactions } from "../../api/apiTransactions";
import { useMarket } from "../../api/useMarket";
import HistoryFilters from "../features/history/HistoryFilters";
import HistoryTable from "../features/history/HistoryTable";
import {
  PAGE_SIZE,
  filtersFromParams,
  paramsFromFilters,
  rangeLabel,
} from "../features/history/historyParams";
import { Button, ButtonLink } from "../ui/Button";
import { Card, CardHeader } from "../ui/Card";
import ErrorBanner from "../ui/ErrorBanner";
import Skeleton from "../ui/Skeleton";

function HistoryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = filtersFromParams(searchParams);
  const { page, symbol, side, dateFrom, dateTo } = filters;
  const { coins } = useMarket();
  const [state, setState] = useState({ items: [], total: 0, loading: true, error: "" });
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: "" }));
    getTransactions({ page, pageSize: PAGE_SIZE, symbol, side, dateFrom, dateTo })
      .then(({ items, total }) => !cancelled && setState({ items, total, loading: false, error: "" }))
      .catch((err) => !cancelled && setState((s) => ({ ...s, loading: false, error: err.message })));
    return () => {
      cancelled = true;
    };
  }, [page, symbol, side, dateFrom, dateTo]);

  // Any filter change starts again from the first page.
  function changeFilters(change) {
    setSearchParams(paramsFromFilters({ ...filters, ...change, page: 1 }));
  }

  function goToPage(next) {
    setSearchParams(paramsFromFilters({ ...filters, page: next }));
  }

  async function exportCsv() {
    setExportError("");
    setExporting(true);
    try {
      await downloadTransactionsCsv(filters);
    } catch (err) {
      setExportError(err.message);
    } finally {
      setExporting(false);
    }
  }

  const { items, total, loading, error } = state;
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = symbol || side || dateFrom || dateTo;
  const symbols = coins.map((c) => c.symbol);
  if (symbol && !symbols.includes(symbol)) symbols.unshift(symbol);

  return (
    <Card>
      <CardHeader
        title="Trade history"
        description={loading ? "Loading…" : `${total} ${total === 1 ? "trade" : "trades"}${filtered ? " match these filters" : ""}`}
        action={
          <Button size="sm" variant="secondary" onClick={exportCsv} disabled={exporting || total === 0}>
            <Download aria-hidden="true" className="size-3.5" />
            {exporting ? "Preparing…" : "Download CSV"}
          </Button>
        }
      />
      <HistoryFilters
        filters={filters}
        symbols={symbols}
        onChange={changeFilters}
        onReset={() => setSearchParams({})}
      />

      {exportError && (
        <div className="px-4 pt-4">
          <ErrorBanner message={exportError} />
        </div>
      )}

      {error ? (
        <div className="p-4">
          <ErrorBanner message={error} />
        </div>
      ) : loading && items.length === 0 ? (
        <div className="space-y-2 p-4">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-9" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="px-4 py-14 text-center">
          <HistoryIcon aria-hidden="true" className="mx-auto size-8 text-fg-subtle" />
          <p className="mt-3 text-sm text-fg">
            {filtered ? "No trades match these filters." : "No trades yet."}
          </p>
          {filtered ? (
            <Button size="sm" variant="secondary" className="mt-4" onClick={() => setSearchParams({})}>
              Clear filters
            </Button>
          ) : (
            <ButtonLink to="/market" size="sm" className="mt-4">
              Go to market
            </ButtonLink>
          )}
        </div>
      ) : (
        <div className={loading ? "opacity-60 transition-opacity" : undefined}>
          <HistoryTable trades={items} />
          <nav
            aria-label="Pages"
            className="flex items-center justify-between gap-3 px-4 py-3 text-xs text-fg-muted"
          >
            <span className="num">{rangeLabel(page, total)}</span>
            <div className="flex items-center gap-1.5">
              <Button
                size="xs"
                variant="secondary"
                aria-label="Previous page"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
              >
                <ChevronLeft aria-hidden="true" className="size-3.5" />
              </Button>
              <span className="num px-1">
                Page {page} of {lastPage}
              </span>
              <Button
                size="xs"
                variant="secondary"
                aria-label="Next page"
                disabled={page >= lastPage}
                onClick={() => goToPage(page + 1)}
              >
                <ChevronRight aria-hidden="true" className="size-3.5" />
              </Button>
            </div>
          </nav>
        </div>
      )}
    </Card>
  );
}

export default HistoryPage;
