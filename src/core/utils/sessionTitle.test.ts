import { describe, expect, it } from "vitest";
import { formatSessionTitle, isDefaultSessionTitle } from "./sessionTitle";

describe("sessionTitle", () => {
  it("recognizes legacy and empty default session titles across locales", () => {
    expect(isDefaultSessionTitle("")).toBe(true);
    expect(isDefaultSessionTitle("  ")).toBe(true);
    expect(isDefaultSessionTitle("新会话")).toBe(true);
    expect(isDefaultSessionTitle("New Chat")).toBe(true);
    expect(isDefaultSessionTitle("new session")).toBe(true);
    expect(isDefaultSessionTitle("Debug WebGPU pipeline")).toBe(false);
  });

  it("replaces default titles with the active locale fallback", () => {
    expect(formatSessionTitle("新会话", "New session")).toBe("New session");
    expect(formatSessionTitle("New Chat", "新会话")).toBe("新会话");
    expect(formatSessionTitle("  Custom Topic  ", "New session")).toBe(
      "Custom Topic",
    );
  });
});
