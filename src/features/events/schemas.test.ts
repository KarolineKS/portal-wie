import { describe, expect, it } from "vitest";
import { eventSchema } from "./schemas";

const valid = {
  title: "Oficina de Git",
  date: "2025-05-10",
  startTime: "19:00",
  endTime: "21:00",
  points: "15",
};

describe("eventSchema", () => {
  it("junta data e horas no fuso de São Paulo", () => {
    const result = eventSchema.parse({ ...valid, checkinCode: " git 25 " });
    expect(result.startsAt.toISOString()).toBe("2025-05-10T22:00:00.000Z");
    expect(result.endsAt.toISOString()).toBe("2025-05-11T00:00:00.000Z");
    expect(result.points).toBe(15);
    expect(result.checkinCode).toBe("GIT25");
  });

  it("recusa término antes do início", () => {
    const result = eventSchema.safeParse({ ...valid, endTime: "18:00" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["endTime"]);
  });

  it("pede a data quando ela falta", () => {
    const result = eventSchema.safeParse({ ...valid, date: undefined });
    expect(result.error?.issues[0]).toMatchObject({ path: ["date"], message: "Escolha a data." });
  });

  it("recusa ano com mais de 4 dígitos", () => {
    expect(eventSchema.safeParse({ ...valid, date: "202719-01-15" }).success).toBe(false);
  });
});
