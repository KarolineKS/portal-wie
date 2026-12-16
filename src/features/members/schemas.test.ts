import { describe, expect, it } from "vitest";
import { accessChoice, isParticipant, roleFields } from "./access";
import { newAccountSchema, staffSchema } from "./schemas";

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

describe("configuração de acesso", () => {
  it.each([
    ["member", "member", false, true],
    ["speaker", "speaker", false, false],
    ["admin", "admin", false, false],
    ["admin_member", "admin", true, true],
  ] as const)(
    "preserva papel e participação para %s",
    (choice, role, adminParticipant, expected) => {
      const fields = roleFields(choice);
      expect(fields).toEqual({ role, adminParticipant });
      expect(accessChoice(fields)).toBe(choice);
      expect(isParticipant(fields)).toBe(expected);
    },
  );

  it("aceita criar participante e administradora participante pelo painel", () => {
    const target = { email: "teste@example.org", name: "Teste" };
    expect(newAccountSchema.safeParse({ ...target, role: "member" }).success).toBe(true);
    expect(newAccountSchema.safeParse({ ...target, role: "admin_member" }).success).toBe(true);
    expect(newAccountSchema.safeParse({ ...target, name: undefined, role: "member" }).success).toBe(
      false,
    );
  });
});
