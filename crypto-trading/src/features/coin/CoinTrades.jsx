import { useEffect, useState } from "react";
import { getTransactions } from "../../../api/apiTransactions";
import { formatDateTime, formatPrice, formatQty, formatUSD } from "../../lib/format";
import { Card, CardHeader } from "../../ui/Card";
import ErrorBanner from "../../ui/ErrorBanner";
import SideBadge from "../../ui/SideBadge";
import { Table, Td, Th, Tr } from "../../ui/Table";

const LIMIT = 5;

/** The user's latest trades in this coin. `version` changes after an order. */
function CoinTrades({ symbol, version }) {
  const [state, setState] = useState({ items: [], total: 0, loading: true, error: "" });

  useEffect(() => {
    let cancelled = false;
    getTransactions({ symbol, pageSize: LIMIT })
      .then(({ items, total }) => !cancelled && setState({ items, total, loading: false, error: "" }))
      .catch((err) => !cancelled && setState((s) => ({ ...s, loading: false, error: err.message })));
    return () => {
      cancelled = true;
    };
  }, [symbol, version]);

  const { items, total, loading, error } = state;
  const description =
    total > LIMIT ? `Latest ${LIMIT} of ${total}` : total ? `${total} in total` : undefined;

  return (
    <Card>
      <CardHeader title={`Your ${symbol} trades`} description={description} />
      {error ? (
        <div className="p-4">
          <ErrorBanner message={error} />
        </div>
      ) : loading ? (
        <p className="px-4 py-6 text-xs text-fg-subtle">Loading trades…</p>
      ) : items.length === 0 ? (
        <p className="px-4 py-6 text-xs text-fg-subtle">No {symbol} trades yet.</p>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Date</Th>
              <Th>Side</Th>
              <Th align="right" className="hidden sm:table-cell">Quantity</Th>
              <Th align="right" className="hidden sm:table-cell">Price</Th>
              <Th align="right">Total</Th>
            </tr>
          </thead>
          <tbody>
            {items.map((tx) => (
              <Tr key={tx.id}>
                <Td className="whitespace-nowrap text-fg-muted">{formatDateTime(tx.created_at)}</Td>
                <Td>
                  <SideBadge side={tx.side} />
                </Td>
                <Td align="right" className="num hidden sm:table-cell">{formatQty(tx.quantity)}</Td>
                <Td align="right" className="num hidden sm:table-cell">{formatPrice(tx.price_usd)}</Td>
                <Td align="right" className="num text-fg">{formatUSD(tx.total_value_usd)}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      )}
    </Card>
  );
}

export default CoinTrades;
