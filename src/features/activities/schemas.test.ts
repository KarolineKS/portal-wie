import { describe, expect, it } from "vitest";
import { activitySchema, reviewSchema } from "./schemas";

const base = { title: "Exercício de Git", points: "20", acceptsLink: "on" };

describe("activitySchema", () => {
  it("usa 23:59 quando só a data do prazo é informada", () => {
    const r = activitySchema.parse({ ...base, dueDate: "2027-03-10" });
    expect(r.dueAt?.toISOString()).toBe("2027-03-11T02:59:00.000Z");
    expect(r).toMatchObject({ acceptsLink: true, acceptsFile: false, points: 20 });
  });

  it("aceita sem prazo", () => {
    expect(activitySchema.parse(base).dueAt).toBeNull();
  });

  it("exige pelo menos um tipo de entrega", () => {
    const r = activitySchema.safeParse({ title: "Sem tipo", points: "5" });
    expect(r.error?.issues[0].path).toEqual(["acceptsFile"]);
  });
});

describe("reviewSchema", () => {
  it("pede comentário ao solicitar ajustes", () => {
    expect(reviewSchema.safeParse({ decision: "changes" }).success).toBe(false);
    expect(
      reviewSchema.safeParse({ decision: "changes", feedback: "Falta o README" }).success,
    ).toBe(true);
    expect(reviewSchema.safeParse({ decision: "approve" }).success).toBe(true);
  });
});
