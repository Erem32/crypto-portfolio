import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "../../lib/cn";
import { formatPct, formatPrice, formatQty, formatSignedUSD, formatUSD, toneOf } from "../../lib/format";
import { ButtonLink } from "../../ui/Button";
import { Card, CardHeader } from "../../ui/Card";
import CoinIcon from "../../ui/CoinIcon";
import Skeleton from "../../ui/Skeleton";
import { Table, Td, Th, Tr } from "../../ui/Table";

const PNL_TONE = { gain: "text-gain", loss: "text-loss", flat: "text-fg-muted" };

/** Every open position valued at live prices, largest first. */
function PositionsPanel({ holdings, loading, className }) {
  const rows = [...holdings].sort((a, b) => b.market_value_usd - a.market_value_usd);

  return (
    <Card className={className}>
      <CardHeader
        title="Positions"
        description={
          rows.length
            ? `${rows.length} open ${rows.length === 1 ? "position" : "positions"}, at market prices`
            : "Valued at market prices"
        }
        action={
          rows.length > 0 && (
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1 text-xs font-medium text-accent-strong hover:text-fg"
            >
              Portfolio <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          )
        }
      />
      {loading ? (
        <div className="space-y-2 p-4">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="px-4 py-12 text-center">
          <p className="text-sm text-fg">You don&apos;t own any coins yet.</p>
          <p className="mt-1 text-xs text-fg-muted">You start with $10,000 of simulated cash.</p>
          <ButtonLink to="/market" size="sm" className="mt-4">
            Browse the market
          </ButtonLink>
        </div>
      ) : (
        <Table>
          <thead>
            <tr>
              <Th>Asset</Th>
              <Th align="right" className="hidden md:table-cell">Quantity</Th>
              <Th align="right" className="hidden xl:table-cell">Avg cost</Th>
              <Th align="right" className="hidden sm:table-cell">Price</Th>
              <Th align="right">Value</Th>
              <Th align="right">P&amp;L</Th>
              <Th className="w-0">
                <span className="sr-only">Trade</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((h) => {
              const tone = PNL_TONE[toneOf(h.unrealized_pnl_usd)];
              return (
                <Tr key={h.symbol}>
                  <Td>
                    <div className="flex items-center gap-2.5">
                      <CoinIcon src={h.logo} symbol={h.symbol} className="size-6" />
                      <div className="min-w-0">
                        <Link
                          to={`/market/${h.symbol}`}
                          className="font-medium text-fg underline-offset-2 hover:text-accent-strong hover:underline"
                        >
                          {h.symbol}
                        </Link>
                        <p className="hidden max-w-[8rem] truncate text-2xs text-fg-subtle sm:block">{h.name}</p>
                      </div>
                    </div>
                  </Td>
                  <Td align="right" className="num hidden text-fg-muted md:table-cell">{formatQty(h.quantity)}</Td>
                  <Td align="right" className="num hidden text-fg-muted xl:table-cell">{formatPrice(h.avg_cost_usd)}</Td>
                  <Td align="right" className="num hidden text-fg-muted sm:table-cell">{formatPrice(h.price)}</Td>
                  <Td align="right" className="num font-medium text-fg">{formatUSD(h.market_value_usd)}</Td>
                  <Td align="right" className={cn("num", tone)}>
                    <div>{formatSignedUSD(h.unrealized_pnl_usd)}</div>
                    <div className="text-2xs">{formatPct(h.unrealized_pnl_pct)}</div>
                  </Td>
                  <Td align="right">
                    <ButtonLink to={`/market/${h.symbol}`} size="xs" variant="secondary">
                      Trade
                    </ButtonLink>
                  </Td>
                </Tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </Card>
  );
}

export default PositionsPanel;
