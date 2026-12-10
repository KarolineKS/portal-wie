import { describe, expect, it } from "vitest";
import { githubUrlSchema, lattesUrlSchema, linkedinUrlSchema, websiteUrlSchema } from "./schemas";

const ok = (s: { safeParse: (v: string) => { success: boolean } }, v: string) =>
  s.safeParse(v).success;

describe("links do perfil", () => {
  it("aceita perfis do LinkedIn", () => {
    expect(ok(linkedinUrlSchema, "https://www.linkedin.com/in/ada")).toBe(true);
    expect(ok(linkedinUrlSchema, "https://br.linkedin.com/in/ada")).toBe(true);
  });

  it("recusa domínio que só imita o LinkedIn", () => {
    expect(ok(linkedinUrlSchema, "https://linkedin.com.evil.io/in/ada")).toBe(false);
    expect(ok(linkedinUrlSchema, "https://evillinkedin.com/in/ada")).toBe(false);
    expect(ok(linkedinUrlSchema, "linkedin.com/in/ada")).toBe(false);
  });

  it("aceita o Lattes do CNPq", () => {
    expect(ok(lattesUrlSchema, "http://lattes.cnpq.br/1234567890123456")).toBe(true);
    expect(ok(lattesUrlSchema, "https://lattes.cnpq.br/1234567890123456")).toBe(true);
    expect(ok(lattesUrlSchema, "https://lattes.com/123")).toBe(false);
  });

  it("aceita o GitHub", () => {
    expect(ok(githubUrlSchema, "https://github.com/ada")).toBe(true);
    expect(ok(githubUrlSchema, "https://gitlab.com/ada")).toBe(false);
  });

  it("aceita qualquer site http(s) e recusa javascript:", () => {
    expect(ok(websiteUrlSchema, "https://ada.dev")).toBe(true);
    expect(ok(websiteUrlSchema, "javascript:alert(1)")).toBe(false);
  });
});
