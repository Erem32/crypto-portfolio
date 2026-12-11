import { useState } from "react";
import { formatPrice, formatQty, formatUSD } from "../../lib/format";
import { Button } from "../../ui/Button";
import CoinIcon from "../../ui/CoinIcon";
import { Field } from "../../ui/Field";
import Modal from "../../ui/Modal";
import SummaryRows from "../../ui/SummaryRows";

function SellModal({ holding, open, onClose, onConfirm }) {
  const [qtyStr, setQtyStr] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!open || !holding) return null;

  const { symbol, name, logo, price = 0, quantity: available = 0 } = holding;
  const qty = Number(qtyStr);
  const valid = Number.isFinite(qty) && qty > 0;
  const exceeds = valid && qty > available;
  const total = valid ? qty * price : 0;

  function close() {
    setQtyStr("");
    onClose?.();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!valid || exceeds) return;
    setIsSubmitting(true);
    try {
      await onConfirm?.({ qty, symbol });
      close();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={close} title={`Sell ${symbol}`}>
      <div className="mb-5 flex items-center gap-3">
        <CoinIcon src={logo} symbol={symbol} className="size-10" />
        <div>
          <p className="text-sm font-medium text-fg">{name}</p>
          <p className="num text-sm text-fg-muted">{formatPrice(price)}</p>
        </div>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field
          id="sell-quantity"
          label="Quantity"
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          placeholder="0.00"
          autoFocus
          value={qtyStr}
          onChange={(e) => setQtyStr(e.target.value)}
          error={exceeds ? "That’s more than you hold." : undefined}
          trailing={
            <button
              type="button"
              onClick={() => setQtyStr(String(available))}
              className="text-xs font-medium text-accent-strong hover:text-fg"
            >
              Max {formatQty(available)}
            </button>
          }
        />

        <SummaryRows
          rows={[
            { label: "You hold", value: `${formatQty(available)} ${symbol}` },
            {
              label: "Estimated proceeds",
              value: valid && !exceeds ? formatUSD(total) : "—",
              strong: true,
            },
          ]}
        />

        <div className="flex gap-2 pt-1">
          <Button variant="secondary" className="flex-1" onClick={close} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="loss"
            className="flex-1"
            disabled={!valid || exceeds || isSubmitting}
          >
            {isSubmitting ? "Selling…" : `Sell ${symbol}`}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default SellModal;
