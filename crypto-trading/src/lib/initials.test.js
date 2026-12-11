import { describe, expect, it } from "vitest";
import { initialsOf } from "./initials";

describe("initialsOf", () => {
  it("uses letters before the @", () => {
    expect(initialsOf("jane.doe@example.com")).toBe("JA");
    expect(initialsOf("m@example.com")).toBe("M");
  });

  it("falls back to a question mark", () => {
    expect(initialsOf("")).toBe("?");
  });
});
