import { describe, expect, it } from "vitest";
import { eventSchema } from "./schemas";

const valid = {
  title: "Oficina de Git",
  startsAt: "2025-05-10T19:00",
  endsAt: "2025-05-10T21:00",
  points: "15",
};

describe("eventSchema", () => {
  it("converte datas locais e pontos", () => {
    const result = eventSchema.parse({ ...valid, checkinCode: " git 25 " });
    expect(result.startsAt.toISOString()).toBe("2025-05-10T22:00:00.000Z");
    expect(result.points).toBe(15);
    expect(result.checkinCode).toBe("GIT25");
  });

  it("recusa fim antes do início", () => {
    const result = eventSchema.safeParse({ ...valid, endsAt: "2025-05-10T18:00" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["endsAt"]);
  });
});
