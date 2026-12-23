import { useState } from "react";
import { cn } from "../../lib/cn";
import { formatDateTime, formatPrice, formatQty, formatUSD } from "../../lib/format";
import { oldPricesFrom } from "../../lib/priceAge";
import { Button } from "../../ui/Button";
import { Card, CardHeader } from "../../ui/Card";
import { Field } from "../../ui/Field";
import SummaryRows from "../../ui/SummaryRows";
import { shortcutQuantity } from "../orders/orderMath";
import { useOrder } from "../orders/useOrder";

const SIDES = [
  { value: "BUY", label: "Buy" },
  { value: "SELL", label: "Sell" },
];
const SHORTCUTS = [0.25, 0.5, 0.75, 1];

/**
 * Market buy/sell form for one coin. The estimate uses the live price; the
 * server fills the order at its own price and calculates the total.
 */
function OrderPanel({ coin, cash, held, onFilled }) {
  const [side, setSide] = useState("BUY");
  const [quantity, setQuantity] = useState("");
  const [filled, setFilled] = useState("");
  const { placeOrder, isSubmitting, error, clearError } = useOrder();

  const price = coin.priceUSD;
  const from = oldPricesFrom([coin]);
  const qty = Number(quantity);
  const valid = Number.isFinite(qty) && qty > 0;
  const total = valid ? qty * price : 0;
  const buying = side === "BUY";
  const tooMuch = valid && (buying ? total > cash : qty > held);
  const tooMuchMessage = buying ? "Not enough cash for this order." : "That's more than you hold.";

  function switchSide(next) {
    setSide(next);
    setQuantity("");
    setFilled("");
    clearError();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!valid || tooMuch) return;
    const tx = await placeOrder({ side, symbol: coin.symbol, quantity: qty });
    if (!tx) return;
    setQuantity("");
    setFilled(
      `${buying ? "Bought" : "Sold"} ${formatQty(tx.quantity)} ${tx.symbol} at ${formatPrice(tx.price_usd)}.`
    );
    onFilled?.();
  }

  return (
    <Card>
      <CardHeader
        title="Trade"
        description={
          from ? `Market order at the price from ${formatDateTime(from)}` : "Market order at the live price"
        }
      />
      <form className="space-y-4 p-4" onSubmit={handleSubmit}>
        <div role="radiogroup" aria-label="Order side" className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-canvas p-1">
          {SIDES.map(({ value, label }) => {
            const selected = side === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => switchSide(value)}
                className={cn(
                  "h-8 rounded-md text-xs font-semibold transition-colors",
                  selected && value === "BUY" && "bg-gain-soft text-gain",
                  selected && value === "SELL" && "bg-loss-soft text-loss",
                  !selected && "text-fg-muted hover:text-fg"
                )}
              >
                {label}
              </button>
            );
          })}
        </div>

        <Field
          id="order-quantity"
          label={`Quantity (${coin.symbol})`}
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          placeholder="0.00"
          value={quantity}
          onChange={(e) => {
            setQuantity(e.target.value);
            setFilled("");
          }}
          error={tooMuch ? tooMuchMessage : error || undefined}
        />

        <div className="grid grid-cols-4 gap-1.5">
          {SHORTCUTS.map((fraction) => (
            <Button
              key={fraction}
              size="xs"
              variant="secondary"
              disabled={buying ? cash <= 0 : held <= 0}
              onClick={() => {
                const amount = shortcutQuantity({ side, fraction, cash, held, price });
                setQuantity(amount > 0 ? String(amount) : "");
                setFilled("");
              }}
            >
              {fraction * 100}%
            </Button>
          ))}
        </div>

        <SummaryRows
          rows={[
            buying
              ? { label: "Available cash", value: formatUSD(cash) }
              : { label: "Available", value: `${formatQty(held)} ${coin.symbol}` },
            { label: "Price", value: formatPrice(price) },
            {
              label: buying ? "Estimated cost" : "Estimated proceeds",
              value: valid ? formatUSD(total) : "—",
              strong: true,
              tone: tooMuch ? "loss" : undefined,
            },
          ]}
        />

        <Button
          type="submit"
          variant={buying ? "gain" : "loss"}
          className="w-full"
          disabled={isSubmitting || !valid || tooMuch}
        >
          {isSubmitting
            ? buying
              ? "Buying…"
              : "Selling…"
            : `${buying ? "Buy" : "Sell"} ${coin.symbol}`}
        </Button>

        <p role="status" className="min-h-4 text-center text-2xs text-gain">
          {filled}
        </p>
      </form>
    </Card>
  );
}

export default OrderPanel;
