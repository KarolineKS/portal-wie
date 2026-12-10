import { describe, expect, it } from "vitest";
import { linkedinUrlSchema } from "./schemas";

describe("linkedinUrlSchema", () => {
  it("aceita perfis do LinkedIn", () => {
    expect(linkedinUrlSchema.safeParse("https://www.linkedin.com/in/ada").success).toBe(true);
    expect(linkedinUrlSchema.safeParse("https://br.linkedin.com/in/ada").success).toBe(true);
  });

  it("recusa outros sites", () => {
    expect(linkedinUrlSchema.safeParse("https://linkedin.com.evil.io/in/ada").success).toBe(false);
    expect(linkedinUrlSchema.safeParse("linkedin.com/in/ada").success).toBe(false);
  });
});
