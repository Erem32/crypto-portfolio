// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Change from "./Change";

afterEach(cleanup);

describe("Change", () => {
  it("shows gains in green with a plus sign", () => {
    render(<Change value={4.761} />);
    const el = screen.getByText("+4.76%");
    expect(el.className).toContain("text-gain");
  });

  it("shows losses in red", () => {
    render(<Change value={-2} />);
    expect(screen.getByText("-2.00%").className).toContain("text-loss");
  });

  it("shows a dash when there is no value", () => {
    render(<Change value={null} />);
    expect(screen.getByText("—").className).toContain("text-fg-muted");
  });
});
