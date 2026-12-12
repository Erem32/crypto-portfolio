import { Link } from "react-router-dom";
import { formatPrice, formatQty, formatSignedUSD, formatUSD, toneOf } from "../../lib/format";
import { Button } from "../../ui/Button";
import Change from "../../ui/Change";
import CoinIcon from "../../ui/CoinIcon";
import Sparkline from "../../ui/Sparkline";
import { Table, Td, Th, Tr } from "../../ui/Table";

const PNL_TONE = { gain: "text-gain", loss: "text-loss", flat: "text-fg-muted" };

function HoldingsTable({ holdings, onSell }) {
  return (
    <Table>
      <thead>
        <tr>
          <Th>Asset</Th>
          <Th align="right" className="hidden md:table-cell">Quantity</Th>
          <Th align="right" className="hidden lg:table-cell">Avg cost</Th>
          <Th align="right" className="hidden sm:table-cell">Price</Th>
          <Th align="right">Value</Th>
          <Th align="right">P&amp;L</Th>
          <Th align="right" className="hidden xl:table-cell">24h</Th>
          <Th className="hidden xl:table-cell">7d</Th>
          <Th align="right">
            <span className="sr-only">Actions</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {holdings.map((h) => (
          <Tr key={h.symbol}>
            <Td>
              <div className="flex items-center gap-2.5">
                <CoinIcon src={h.logo} symbol={h.symbol} className="size-6 max-sm:hidden" />
                <div className="min-w-0">
                  <Link to={`/market/${h.symbol}`} className="font-medium text-fg hover:text-accent-strong hover:underline underline-offset-2">{h.symbol}</Link>
                  <p className="max-w-[5.5rem] truncate text-2xs text-fg-subtle sm:max-w-[8rem]">
                    <span className="md:hidden num">{formatQty(h.quantity)}</span>
                    <span className="hidden md:inline">{h.name}</span>
                  </p>
                </div>
              </div>
            </Td>
            <Td align="right" className="num hidden text-fg-muted md:table-cell">
              {formatQty(h.quantity)}
            </Td>
            <Td align="right" className="num hidden text-fg-muted lg:table-cell">
              {formatPrice(h.avg_cost_usd)}
            </Td>
            <Td align="right" className="num hidden text-fg sm:table-cell">
              {formatPrice(h.price)}
            </Td>
            <Td align="right" className="num font-medium text-fg">
              {formatUSD(h.market_value_usd)}
            </Td>
            <Td align="right">
              <p className={`num ${PNL_TONE[toneOf(h.unrealized_pnl_usd)]}`}>
                {formatSignedUSD(h.unrealized_pnl_usd)}
              </p>
              <Change value={h.unrealized_pnl_pct} className="text-2xs" />
            </Td>
            <Td align="right" className="hidden xl:table-cell">
              <Change value={h.change24hPct} />
            </Td>
            <Td className="hidden xl:table-cell">
              <Sparkline data={h.sparkline} />
            </Td>
            <Td align="right">
              <Button variant="secondary" size="xs" onClick={() => onSell(h)}>
                Sell
              </Button>
            </Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}

export default HoldingsTable;
