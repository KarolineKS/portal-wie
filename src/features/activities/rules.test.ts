import { describe, expect, it } from "vitest";
import { activityView, canSubmit, hasContent } from "./rules";

const due = { dueAt: new Date("2027-03-10T23:59:00Z") };
const before = new Date("2027-03-10T12:00:00Z");
const after = new Date("2027-03-11T12:00:00Z");

describe("canSubmit", () => {
  it("deixa enviar e editar até o prazo", () => {
    expect(canSubmit(due, null, before)).toBe(true);
    expect(canSubmit(due, "submitted", before)).toBe(true);
    expect(canSubmit(due, null, after)).toBe(false);
    expect(canSubmit(due, "submitted", after)).toBe(false);
  });

  it("deixa reenviar depois de pedido de ajuste, mesmo fora do prazo", () => {
    expect(canSubmit(due, "changes_requested", after)).toBe(true);
  });

  it("trava depois de aprovada", () => {
    expect(canSubmit(due, "approved", before)).toBe(false);
  });

  it("sem prazo, fica sempre aberta", () => {
    expect(canSubmit({ dueAt: null }, null, after)).toBe(true);
  });
});

describe("activityView", () => {
  it("mostra a situação certa", () => {
    expect(activityView(due, null, before)).toBe("todo");
    expect(activityView(due, null, after)).toBe("missed");
    expect(activityView(due, "approved", after)).toBe("approved");
  });
});

describe("hasContent", () => {
  it("exige pelo menos um item", () => {
    expect(hasContent({ hasFile: false })).toBe(false);
    expect(hasContent({ text: "ok", hasFile: false })).toBe(true);
    expect(hasContent({ hasFile: true })).toBe(true);
  });
});
