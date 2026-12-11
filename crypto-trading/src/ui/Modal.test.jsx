// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Modal from "./Modal";

afterEach(cleanup);

function renderModal(props = {}) {
  const onClose = vi.fn();
  render(
    <Modal open title="Buy BTC" onClose={onClose} {...props}>
      <input aria-label="Quantity" />
      <button type="button">Confirm</button>
    </Modal>
  );
  return { onClose };
}

describe("Modal", () => {
  it("renders nothing when closed", () => {
    renderModal({ open: false });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("is labelled by its title and focuses the first field", () => {
    renderModal();
    expect(screen.getByRole("dialog", { name: "Buy BTC" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText("Quantity"));
  });

  it("closes on Escape and on the close button", async () => {
    const user = userEvent.setup();
    const { onClose } = renderModal();
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("keeps Tab focus inside the dialog", async () => {
    const user = userEvent.setup();
    renderModal();
    const dialog = screen.getByRole("dialog");
    for (let i = 0; i < 5; i += 1) {
      await user.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
  });
});
