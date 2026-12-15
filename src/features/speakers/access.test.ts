import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/dal", () => ({ requireUser: vi.fn() }));
// A palestrante "spk" dá a aula "aula-1" e nenhuma outra.
vi.mock("@/db", () => ({
  getDb: () => ({
    select: () => ({
      from: () => ({
        where: () => ({
          limit: async () => (currentLookup === "spk:aula-1" ? [{ userId: "spk" }] : []),
        }),
      }),
    }),
  }),
}));
let currentLookup = "";
vi.mock("drizzle-orm", async (orig) => {
  const real = await orig<typeof import("drizzle-orm")>();
  return {
    ...real,
    and: (...parts: unknown[]) => parts,
    eq: (_col: unknown, value: string) => {
      currentLookup = value === "spk" ? `spk:${currentLookup}` : value;
      return value;
    },
  };
});

const { canReviewActivity } = await import("./access");

const admin = { id: "adm", name: "A", email: "a@x", role: "admin" as const };
const speaker = { id: "spk", name: "S", email: "s@x", role: "speaker" as const };
const member = { id: "mem", name: "M", email: "m@x", role: "member" as const };

describe("canReviewActivity", () => {
  it("admin corrige qualquer atividade, até sem aula", async () => {
    expect(await canReviewActivity(admin, { eventId: null })).toBe(true);
    expect(await canReviewActivity(admin, { eventId: "aula-2" })).toBe(true);
  });

  it("palestrante corrige só as atividades das aulas dela", async () => {
    expect(await canReviewActivity(speaker, { eventId: "aula-1" })).toBe(true);
    expect(await canReviewActivity(speaker, { eventId: "aula-2" })).toBe(false);
    expect(await canReviewActivity(speaker, { eventId: null })).toBe(false);
  });

  it("participante nunca corrige", async () => {
    expect(await canReviewActivity(member, { eventId: "aula-1" })).toBe(false);
  });
});
