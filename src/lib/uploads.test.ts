import { describe, expect, it } from "vitest";
import { contentDisposition, fileExtension, formatBytes, isAllowedExtension } from "./uploads";

describe("uploads", () => {
  it("lê a extensão em minúsculas", () => {
    expect(fileExtension("Aula 1.PDF")).toBe("pdf");
    expect(fileExtension("semextensao")).toBe("");
  });

  it("bloqueia extensões perigosas", () => {
    expect(isAllowedExtension("slides.pptx")).toBe(true);
    expect(isAllowedExtension("pagina.html")).toBe(false);
    expect(isAllowedExtension("script.exe")).toBe(false);
    expect(isAllowedExtension("imagem.svg")).toBe(false);
  });

  it("codifica nomes com acento no Content-Disposition", () => {
    expect(contentDisposition("attachment", 'Introdução "IA".pdf')).toBe(
      `attachment; filename="Introdu__o _IA_.pdf"; filename*=UTF-8''Introdu%C3%A7%C3%A3o%20%22IA%22.pdf`,
    );
  });

  it("formata tamanhos", () => {
    expect(formatBytes(2_500_000)).toBe("2.4 MB");
  });
});
