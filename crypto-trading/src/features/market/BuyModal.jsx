import { useState } from "react";
import { formatPrice, formatUSD } from "../../lib/format";
import { Button } from "../../ui/Button";
import CoinIcon from "../../ui/CoinIcon";
import { Field } from "../../ui/Field";
import Modal from "../../ui/Modal";
import SummaryRows from "../../ui/SummaryRows";
import { floorTo } from "../orders/orderMath";
import { useOrder } from "../orders/useOrder";

function BuyModal({ coin, open, cash, onClose, onConfirm }) {
  const [quantity, setQuantity] = useState("");
  const [inputError, setInputError] = useState("");
  const { placeOrder, isSubmitting, error: orderError, clearError } = useOrder();
  const error = inputError || orderError;

  if (!open || !coin) return null;

  const qty = Number(quantity) || 0;
  const price = coin.priceUSD ?? 0;
  const total = qty * price;
  const safeCash = typeof cash === "number" ? cash : 0;
  const exceedsCash = total > safeCash;

  function close() {
    setQuantity("");
    setInputError("");
    clearError();
    onClose();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setInputError("");

    if (qty <= 0) {
      setInputError("Enter a quantity greater than 0.");
      return;
    }
    if (exceedsCash) return;

    const tx = await placeOrder({ side: "BUY", symbol: coin.symbol, quantity: qty });
    if (!tx) return;
    onConfirm?.(tx);
    close();
  }

  return (
    <Modal open={open} onClose={close} title={`Buy ${coin.symbol}`}>
      <div className="mb-5 flex items-center gap-3">
        <CoinIcon src={coin.logoUrl} symbol={coin.symbol} className="size-10" />
        <div>
          <p className="text-sm font-medium text-fg">{coin.name}</p>
          <p className="num text-sm text-fg-muted">{formatPrice(price)}</p>
        </div>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field
          id="buy-quantity"
          label="Quantity"
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          placeholder="0.00"
          autoFocus
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          error={
            exceedsCash ? "Not enough cash for this order." : error || undefined
          }
          trailing={
            <button
              type="button"
              onClick={() =>
                price > 0 && setQuantity(String(floorTo(safeCash / price)))
              }
              className="text-xs font-medium text-accent-strong hover:text-fg"
            >
              Max
            </button>
          }
        />

        <SummaryRows
          rows={[
            { label: "Available cash", value: formatUSD(safeCash) },
            {
              label: "Estimated total",
              value: qty > 0 ? formatUSD(total) : "—",
              strong: true,
            },
            {
              label: "Cash after order",
              value: qty > 0 ? formatUSD(safeCash - total) : "—",
              tone: exceedsCash ? "loss" : undefined,
            },
          ]}
        />

        <div className="flex gap-2 pt-1">
          <Button variant="secondary" className="flex-1" onClick={close} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="gain"
            className="flex-1"
            disabled={isSubmitting || qty <= 0 || exceedsCash}
          >
            {isSubmitting ? "Buying…" : `Buy ${coin.symbol}`}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default BuyModal;
