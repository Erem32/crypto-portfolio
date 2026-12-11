import { useState } from "react";
import { getRecentTransactions } from "../../../api/apiTransactions";

function AccountTransactionsPanel() {
  const [showTx, setShowTx] = useState(false);
  const [txLoading, setTxLoading] = useState(false);
  const [txError, setTxError] = useState("");
  const [transactions, setTransactions] = useState([]);

  async function handleToggleTransactions() {
    if (!showTx && transactions.length === 0) {
      setTxLoading(true);
      setTxError("");
      try {
        const data = await getRecentTransactions(5);
        setTransactions(data);
      } catch (err) {
        setTxError(err.message || "Failed to load transactions");
      } finally {
        setTxLoading(false);
      }
    }

    setShowTx((v) => !v);
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-6 ">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-fg">
            Recent transactions
          </h2>
          <p className="mt-1 text-xs text-fg-muted">
            Shows the last few BUY / SELL operations for this account.
          </p>
        </div>
        <button
          type="button"
          onClick={handleToggleTransactions}
          className="inline-flex items-center rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-fg hover:bg-surface-2 focus:outline-none focus:ring-2 focus:ring-accent"
        >
          {showTx ? "Hide" : "Show"} list
        </button>
      </div>

      {showTx && (
        <div className="mt-4">
          {txLoading && (
            <p className="text-xs text-fg-muted">Loading transactions…</p>
          )}
          {txError && <p className="text-xs text-loss">{txError}</p>}
          {!txLoading && !txError && transactions.length === 0 && (
            <p className="text-xs text-fg-muted">
              No transactions yet. Buy or sell something in the Market tab.
            </p>
          )}

          {!txLoading && !txError && transactions.length > 0 && (
            <ul className="divide-y divide-line text-xs">
              {transactions.map((tx) => (
                <li
                  key={tx.id}
                  className="py-2 flex items-center justify-between"
                >
                  <div className="flex flex-col">
                    <span className="font-medium text-fg">
                      {tx.symbol} · {tx.side}
                    </span>
                    <span className="text-[11px] text-fg-muted">
                      {new Date(tx.created_at).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-fg">
                      {tx.quantity} @ ${tx.price_usd.toFixed(2)}
                    </p>
                    <p className="text-[11px] text-fg-muted">
                      Total: ${tx.total_value_usd.toFixed(2)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default AccountTransactionsPanel;
