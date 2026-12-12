const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const usdCompact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 2,
});

export const formatUSD = (n) => usd.format(n);

/** Prices below a dollar need more decimals to be useful. */
export function formatPrice(n) {
  if (!Number.isFinite(n)) return "—";
  if (Math.abs(n) >= 1) return usd.format(n);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumSignificantDigits: 4,
  }).format(n);
}

export const formatCompactUSD = (n) => usdCompact.format(n);

/** "+$12.30" / "-$4.00", for profit and loss. */
export function formatSignedUSD(n) {
  if (!Number.isFinite(n)) return "—";
  const sign = n > 0 ? "+" : n < 0 ? "-" : "";
  return `${sign}${usd.format(Math.abs(n))}`;
}

/** "+2.35%" / "-1.20%"; a dash when there is nothing to compare against. */
export function formatPct(n) {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—";
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(2)}%`;
}

/** Trims trailing zeros from coin quantities: 0.1000000000 -> 0.1. */
export function formatQty(n) {
  if (!Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 8 }).format(n);
}

const shortDate = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

const dateTime = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** "Dec 6", from a timestamp in ms or an ISO string. */
export const formatShortDate = (value) => shortDate.format(new Date(value));

/** "Dec 12, 4:43 PM", from a timestamp in ms or an ISO string. */
export const formatDateTime = (value) => dateTime.format(new Date(value));

const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });

/** "4:43 PM", from a timestamp in ms or an ISO string. */
export const formatTime = (value) => time.format(new Date(value));

/** "gain", "loss" or "flat", used to pick a colour. */
export function toneOf(n) {
  if (!Number.isFinite(n) || n === 0) return "flat";
  return n > 0 ? "gain" : "loss";
}

export const formatChange24h = (change24hPct) => {
  const roundedChange = Number.isFinite(change24hPct)
    ? change24hPct.toFixed(2)
    : "0.00";

  const changeWithSign =
    change24hPct > 0 ? `+${roundedChange}%` : `${roundedChange}%`;

  const changeTone = change24hPct >= 0 ? "positive" : "negative";

  return { roundedChange, changeWithSign, changeTone };
};
