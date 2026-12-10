import { randomInt } from "node:crypto";
import { describe, expect, it } from "vitest";
import { CODE_PATTERN, certificateStatus, generateCode, normalizeCertificateCode } from "./rules";

describe("certificateStatus", () => {
  const base = { released: true, attended: 3, minAttendances: 4, issuedId: null };

  it("fica bloqueado até a organização liberar", () => {
    expect(certificateStatus({ ...base, attended: 10, released: false })).toEqual({
      kind: "locked",
    });
  });

  it("libera quem cumpre o mínimo e mostra quanto falta para as outras", () => {
    expect(certificateStatus({ ...base, attended: 4 })).toEqual({ kind: "eligible" });
    expect(certificateStatus(base)).toEqual({ kind: "missing", remaining: 1 });
  });

  it("certificado já emitido vale mesmo se a regra mudar depois", () => {
    expect(certificateStatus({ ...base, released: false, attended: 0, issuedId: "x" })).toEqual({
      kind: "issued",
      issuedId: "x",
    });
  });
});

describe("códigos", () => {
  it("geram no formato WIE-XXXX-XXXX, sem caracteres ambíguos", () => {
    for (let i = 0; i < 200; i++) expect(generateCode(randomInt)).toMatch(CODE_PATTERN);
    expect(generateCode(() => 0)).toBe("WIE-AAAA-AAAA");
  });

  it("aceitam o que a pessoa digitar com espaços e minúsculas", () => {
    expect(normalizeCertificateCode(" wie-abcd-2345 ")).toBe("WIE-ABCD-2345");
  });
});
