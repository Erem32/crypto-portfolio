// @vitest-environment jsdom
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { SettingsProvider, useSettings } from "./SettingsContext";

const KEY = "crypto_sim_settings_v1";

function Probe() {
  const { showPortfolioSummary, updateSetting } = useSettings();
  return (
    <button type="button" onClick={() => updateSetting("showPortfolioSummary", !showPortfolioSummary)}>
      {String(showPortfolioSummary)}
    </button>
  );
}

function renderProvider() {
  return render(
    <StrictMode>
      <SettingsProvider>
        <Probe />
      </SettingsProvider>
    </StrictMode>
  );
}

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("SettingsProvider", () => {
  it("uses the defaults when nothing is stored", () => {
    renderProvider();
    expect(screen.getByRole("button").textContent).toBe("true");
  });

  it("keeps a saved preference across a reload", () => {
    localStorage.setItem(KEY, JSON.stringify({ showPortfolioSummary: false }));
    renderProvider();
    expect(screen.getByRole("button").textContent).toBe("false");
    expect(JSON.parse(localStorage.getItem(KEY)).showPortfolioSummary).toBe(false);
  });

  it("saves a change", () => {
    renderProvider();
    act(() => screen.getByRole("button").click());
    expect(JSON.parse(localStorage.getItem(KEY)).showPortfolioSummary).toBe(false);
  });

  it("falls back to the defaults when storage holds invalid JSON", () => {
    localStorage.setItem(KEY, "{not json");
    renderProvider();
    expect(screen.getByRole("button").textContent).toBe("true");
  });
});
