import { describe, expect, it } from "vitest";
import {
  formatChange24h,
  formatDateTime,
  formatPct,
  formatPrice,
  formatQty,
  formatShortDate,
  formatSignedUSD,
  formatUSD,
  toneOf,
} from "./format";

describe("formatUSD", () => {
  it("formats a number as US dollars", () => {
    expect(formatUSD(1234.5)).toBe("$1,234.50");
  });

  it("rounds to two decimal places", () => {
    expect(formatUSD(0.129)).toBe("$0.13");
  });
});

describe("formatChange24h", () => {
  it("adds a plus sign and positive tone for gains", () => {
    expect(formatChange24h(2.345)).toEqual({
      roundedChange: "2.35",
      changeWithSign: "+2.35%",
      changeTone: "positive",
    });
  });

  it("keeps the minus sign and negative tone for losses", () => {
    expect(formatChange24h(-1.2)).toEqual({
      roundedChange: "-1.20",
      changeWithSign: "-1.20%",
      changeTone: "negative",
    });
  });

  it("falls back to zero when the value is missing", () => {
    expect(formatChange24h(undefined).changeWithSign).toBe("0.00%");
  });
});

describe("formatPrice", () => {
  it("uses cents for prices above a dollar", () => {
    expect(formatPrice(50123.456)).toBe("$50,123.46");
  });

  it("keeps significant digits for small prices", () => {
    expect(formatPrice(0.00001234)).toBe("$0.00001234");
  });
});

describe("formatSignedUSD", () => {
  it("shows the sign before the dollar sign", () => {
    expect(formatSignedUSD(12.3)).toBe("+$12.30");
    expect(formatSignedUSD(-4)).toBe("-$4.00");
    expect(formatSignedUSD(0)).toBe("$0.00");
  });
});

describe("formatPct", () => {
  it("adds a plus sign to gains", () => {
    expect(formatPct(4.761)).toBe("+4.76%");
    expect(formatPct(-2)).toBe("-2.00%");
  });

  it("shows a dash when there is no value", () => {
    expect(formatPct(null)).toBe("—");
  });
});

describe("formatQty", () => {
  it("drops trailing zeros", () => {
    expect(formatQty(0.1)).toBe("0.1");
    expect(formatQty(1234.5)).toBe("1,234.5");
  });
});

describe("toneOf", () => {
  it("maps signs to tones", () => {
    expect(toneOf(1)).toBe("gain");
    expect(toneOf(-1)).toBe("loss");
    expect(toneOf(0)).toBe("flat");
    expect(toneOf(NaN)).toBe("flat");
  });
});

// Dates are built in local time so the expected strings hold in any time zone.
// Newer ICU versions put a narrow no-break space before AM/PM.
const plainSpaces = (text) => text.replace(/\s/g, " ");

describe("formatShortDate", () => {
  it("formats a ms timestamp with English month names", () => {
    expect(formatShortDate(new Date(2026, 11, 6).getTime())).toBe("Dec 6");
  });

  it("accepts an ISO string", () => {
    expect(formatShortDate("2026-03-15T10:00:00")).toBe("Mar 15");
  });
});

describe("formatDateTime", () => {
  it("formats a ms timestamp as month, day and 12-hour time", () => {
    const ms = new Date(2026, 11, 12, 16, 43).getTime();
    expect(plainSpaces(formatDateTime(ms))).toBe("Dec 12, 4:43 PM");
  });

  it("accepts an ISO string", () => {
    expect(plainSpaces(formatDateTime("2026-01-05T09:07:00"))).toBe(
      "Jan 5, 9:07 AM"
    );
  });
});
