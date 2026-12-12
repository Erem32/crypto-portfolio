// Quantities are stored with up to 10 decimals. Shortcuts round down to 6 so
// an order never asks for more cash or coins than there are.
const DECIMALS = 6;

export function floorTo(value, decimals = DECIMALS) {
  const factor = 10 ** decimals;
  return Math.floor(value * factor) / factor;
}

/**
 * The quantity for a "25% / 50% / 75% / 100%" shortcut: a share of the cash
 * when buying, or a share of the coins held when selling.
 */
export function shortcutQuantity({ side, fraction, cash = 0, held = 0, price = 0 }) {
  if (side === "BUY") return price > 0 ? floorTo((cash * fraction) / price) : 0;
  // Selling everything must not leave dust behind, so 100% is the exact amount.
  return fraction === 1 ? held : floorTo(held * fraction);
}
