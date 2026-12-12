import { Link } from "react-router-dom";
import { formatDateTime, formatPrice, formatQty, formatUSD } from "../../lib/format";
import SideBadge from "../../ui/SideBadge";
import { Table, Td, Th, Tr } from "../../ui/Table";

/** One page of trades. A sale shows its proceeds in green: cash coming in. */
function HistoryTable({ trades }) {
  return (
    <Table>
      <thead>
        <tr>
          <Th>Date</Th>
          <Th>Coin</Th>
          <Th>Side</Th>
          <Th align="right" className="hidden sm:table-cell">Quantity</Th>
          <Th align="right" className="hidden sm:table-cell">Price</Th>
          <Th align="right">Total</Th>
        </tr>
      </thead>
      <tbody>
        {trades.map((tx) => (
          <Tr key={tx.id}>
            <Td className="num whitespace-nowrap text-fg-muted">{formatDateTime(tx.created_at)}</Td>
            <Td>
              <Link
                to={`/market/${tx.symbol}`}
                className="font-medium text-fg underline-offset-2 hover:text-accent-strong hover:underline"
              >
                {tx.symbol}
              </Link>
            </Td>
            <Td>
              <SideBadge side={tx.side} />
            </Td>
            <Td align="right" className="num hidden text-fg-muted sm:table-cell">{formatQty(tx.quantity)}</Td>
            <Td align="right" className="num hidden text-fg-muted sm:table-cell">{formatPrice(tx.price_usd)}</Td>
            <Td align="right" className={tx.side === "SELL" ? "num text-gain" : "num text-fg"}>
              {tx.side === "SELL" ? "+" : "−"}
              {formatUSD(tx.total_value_usd)}
            </Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}

export default HistoryTable;
