import MarketRow from "./MarketRow";

function MarketTableBody({ coins, onBuy }) {
  return (
    <tbody className="divide-y divide-line text-fg">
      {coins.map((coin) => (
        <MarketRow key={coin.symbol} coin={coin} onBuy={onBuy} />
      ))}
    </tbody>
  );
}

export default MarketTableBody;
