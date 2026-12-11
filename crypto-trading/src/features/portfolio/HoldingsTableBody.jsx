import HoldingsTableRow from "./HoldingsTableRow";

function HoldingsTableBody({ holdings, onSell }) {
  return (
    <tbody className="divide-y divide-line text-fg">
      {holdings.map((holding) => (
        <HoldingsTableRow
          holding={holding}
          onSell={onSell}
          key={holding.name}
        />
      ))}
    </tbody>
  );
}

export default HoldingsTableBody;
