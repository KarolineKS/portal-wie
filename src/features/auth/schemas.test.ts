import { describe, expect, it } from "vitest";
import { changePasswordSchema, registerSchema } from "./schemas";

describe("changePasswordSchema", () => {
  it("exige nova senha com 8+ caracteres e confirmação igual", () => {
    expect(
      changePasswordSchema.safeParse({
        current: "x",
        password: "nova-senha",
        confirm: "nova-senha",
      }).success,
    ).toBe(true);
    const diff = changePasswordSchema.safeParse({
      current: "x",
      password: "nova-senha",
      confirm: "outra-senha",
    });
    expect(diff.success).toBe(false);
    expect(diff.error?.issues[0]?.path).toEqual(["confirm"]);
    expect(
      changePasswordSchema.safeParse({ current: "x", password: "curta", confirm: "curta" }).success,
    ).toBe(false);
  });
});

describe("registerSchema", () => {
  const base = { name: "Dayane", email: "d@x.com", password: "12345678" };
  it("entra como participante por padrão e aceita palestrante", () => {
    expect(registerSchema.parse(base).role).toBe("member");
    expect(registerSchema.parse({ ...base, role: "speaker" }).role).toBe("speaker");
  });
  it("não deixa ninguém se cadastrar como admin", () => {
    expect(registerSchema.safeParse({ ...base, role: "admin" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, role: "admin_member" }).success).toBe(false);
    expect(registerSchema.parse({ ...base, adminParticipant: true })).not.toHaveProperty(
      "adminParticipant",
    );
  });
});
