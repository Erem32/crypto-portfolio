import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { formatPrice } from "../../lib/format";
import { cn } from "../../lib/cn";
import { Button } from "../../ui/Button";
import Change from "../../ui/Change";
import CoinIcon from "../../ui/CoinIcon";
import Sparkline from "../../ui/Sparkline";
import { SortableTh, Table, Td, Th, Tr } from "../../ui/Table";

/** Price cell that briefly flashes green or red when the price changes. */
function LivePrice({ value }) {
  const previous = useRef(value);
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    if (value === previous.current) return undefined;
    setFlash(value > previous.current ? "up" : "down");
    previous.current = value;
    const id = setTimeout(() => setFlash(null), 1200);
    return () => clearTimeout(id);
  }, [value]);

  return (
    <span
      className={cn(
        "num rounded px-1.5 py-0.5 text-fg transition-colors duration-700",
        flash === "up" && "bg-gain-soft text-gain duration-100",
        flash === "down" && "bg-loss-soft text-loss duration-100"
      )}
    >
      {formatPrice(value)}
    </span>
  );
}

function MarketTable({ coins, sort, onSort, onBuy }) {
  const sortProps = { sort, onSort };
  return (
    <Table>
      <thead>
        <tr>
          <SortableTh label="#" sortKey="rank" {...sortProps} className="hidden w-12 sm:table-cell" />
          <SortableTh label="Asset" sortKey="name" {...sortProps} />
          <SortableTh label="Price" sortKey="priceUSD" align="right" {...sortProps} />
          <SortableTh
            label="24h"
            sortKey="change24hPct"
            align="right"
            className="hidden sm:table-cell"
            {...sortProps}
          />
          <Th className="hidden md:table-cell">7 days</Th>
          <Th align="right">
            <span className="sr-only">Actions</span>
          </Th>
        </tr>
      </thead>
      <tbody>
        {coins.map((coin) => (
          <Tr key={coin.symbol}>
            <Td className="num hidden text-fg-subtle sm:table-cell">{coin.rank}</Td>
            <Td>
              <div className="flex items-center gap-2.5">
                <CoinIcon src={coin.logoUrl} symbol={coin.symbol} className="size-6" />
                <div className="min-w-0">
                  <Link to={`/market/${coin.symbol}`} className="font-medium text-fg hover:text-accent-strong hover:underline underline-offset-2">{coin.symbol}</Link>
                  <p className="hidden max-w-[9rem] truncate text-2xs text-fg-subtle sm:block">{coin.name}</p>
                </div>
              </div>
            </Td>
            <Td align="right">
              <div className="flex flex-col items-end">
                <LivePrice value={coin.priceUSD} />
                <Change value={coin.change24hPct} className="text-xs sm:hidden" />
              </div>
            </Td>
            <Td align="right" className="hidden sm:table-cell">
              <Change value={coin.change24hPct} />
            </Td>
            <Td className="hidden md:table-cell">
              <Sparkline data={coin.sparkline} width={112} />
            </Td>
            <Td align="right">
              <Button size="xs" variant="secondary" onClick={() => onBuy(coin)}>
                Buy
              </Button>
            </Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}

export default MarketTable;
