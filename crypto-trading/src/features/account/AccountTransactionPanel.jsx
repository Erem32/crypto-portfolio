import { History } from "lucide-react";
import { formatPrice, formatQty, formatUSD } from "../../lib/format";
import { cn } from "../../lib/cn";
import { ButtonLink } from "../../ui/Button";
import { Card, CardHeader } from "../../ui/Card";
import Skeleton from "../../ui/Skeleton";
import { Table, Td, Th, Tr } from "../../ui/Table";

const formatWhen = (iso) =>
  new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function SideBadge({ side }) {
  return (
    <span
      className={cn(
        "rounded px-1.5 py-0.5 text-[11px] font-semibold",
        side === "BUY" ? "bg-gain-soft text-gain" : "bg-loss-soft text-loss"
      )}
    >
      {side}
    </span>
  );
}

function AccountTransactionPanel({ transactions, loading, error }) {
  return (
    <Card>
      <CardHeader title="Recent transactions" description="Your latest buy and sell orders" />
      <div className="mt-3">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-10" />
            ))}
          </div>
        ) : error ? (
          <p className="p-5 text-sm text-loss">{error}</p>
        ) : transactions.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <History aria-hidden="true" className="mx-auto size-8 text-fg-subtle" />
            <p className="mt-3 text-sm text-fg">No trades yet</p>
            <ButtonLink to="/market" size="sm" className="mt-4">
              Go to market
            </ButtonLink>
          </div>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Order</Th>
                <Th align="right" className="hidden sm:table-cell">Quantity</Th>
                <Th align="right" className="hidden sm:table-cell">Price</Th>
                <Th align="right">Total</Th>
                <Th align="right" className="hidden md:table-cell">Date</Th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <Tr key={tx.id}>
                  <Td>
                    <div className="flex items-center gap-2">
                      <SideBadge side={tx.side} />
                      <span className="font-medium text-fg">{tx.symbol}</span>
                    </div>
                  </Td>
                  <Td align="right" className="num hidden text-fg-muted sm:table-cell">
                    {formatQty(tx.quantity)}
                  </Td>
                  <Td align="right" className="num hidden text-fg-muted sm:table-cell">
                    {formatPrice(tx.price_usd)}
                  </Td>
                  <Td align="right" className="num text-fg">
                    {formatUSD(tx.total_value_usd)}
                  </Td>
                  <Td align="right" className="num hidden text-xs text-fg-subtle md:table-cell">
                    {formatWhen(tx.created_at)}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>
    </Card>
  );
}

export default AccountTransactionPanel;
