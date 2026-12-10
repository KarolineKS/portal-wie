import { describe, expect, it } from "vitest";
import { safeNextPath } from "./redirect";

describe("safeNextPath", () => {
  it("aceita caminhos internos", () => {
    expect(safeNextPath("/eventos/123")).toBe("/eventos/123");
  });

  it("bloqueia URLs externas", () => {
    expect(safeNextPath("https://evil.com")).toBe("/painel");
    expect(safeNextPath("//evil.com")).toBe("/painel");
    expect(safeNextPath("/\\evil.com")).toBe("/painel");
    expect(safeNextPath(undefined)).toBe("/painel");
  });
});
