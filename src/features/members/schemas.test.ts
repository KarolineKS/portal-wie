import { describe, expect, it } from "vitest";
import { staffSchema } from "./schemas";

describe("staffSchema", () => {
  it("aceita administradora e palestrante, com e-mail normalizado", () => {
    const r = staffSchema.parse({ email: " Dayane@Exemplo.com ", role: "admin" });
    expect(r).toEqual({ email: "dayane@exemplo.com", role: "admin" });
    expect(staffSchema.safeParse({ email: "a@b.com", role: "speaker" }).success).toBe(true);
  });

  it("não deixa dar o papel de participante por aqui", () => {
    expect(staffSchema.safeParse({ email: "a@b.com", role: "member" }).success).toBe(false);
  });
});
