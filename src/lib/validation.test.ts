import { describe, expect, it } from "vitest";
import { httpUrl } from "./validation";

describe("httpUrl", () => {
  it("aceita http e https", () => {
    expect(httpUrl().safeParse("https://meet.google.com/abc").success).toBe(true);
  });

  it("recusa javascript: e data:", () => {
    expect(httpUrl().safeParse("javascript:alert(1)").success).toBe(false);
    expect(httpUrl().safeParse("data:text/html,oi").success).toBe(false);
  });
});
