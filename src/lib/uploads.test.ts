import { describe, expect, it } from "vitest";
import {
  contentDisposition,
  fileExtension,
  formatBytes,
  isAllowedExtension,
  isVideoName,
  mimeForName,
  parseRange,
  titleFromFileName,
} from "./uploads";

describe("uploads", () => {
  it("lê a extensão em minúsculas", () => {
    expect(fileExtension("Aula 1.PDF")).toBe("pdf");
    expect(fileExtension("semextensao")).toBe("");
  });

  it("aceita vídeos e bloqueia extensões perigosas", () => {
    expect(isAllowedExtension("slides.pptx")).toBe(true);
    expect(isAllowedExtension("aula.MP4")).toBe(true);
    expect(isAllowedExtension("aula.mov")).toBe(true);
    expect(isAllowedExtension("pagina.html")).toBe(false);
    expect(isAllowedExtension("script.exe")).toBe(false);
    expect(isAllowedExtension("imagem.svg")).toBe(false);
  });

  it("define o tipo pela extensão, não pelo navegador", () => {
    expect(mimeForName("aula.mov")).toBe("video/quicktime");
    expect(mimeForName("planilha.xlsx")).toBe("application/octet-stream");
    expect(isVideoName("gravacao.webm")).toBe(true);
    expect(isVideoName("slides.pdf")).toBe(false);
  });

  it("codifica nomes com acento no Content-Disposition", () => {
    expect(contentDisposition("attachment", 'Introdução "IA".pdf')).toBe(
      `attachment; filename="Introdu__o _IA_.pdf"; filename*=UTF-8''Introdu%C3%A7%C3%A3o%20%22IA%22.pdf`,
    );
  });

  it("formata tamanhos e títulos", () => {
    expect(formatBytes(2_500_000)).toBe("2.4 MB");
    expect(formatBytes(3 * 1024 ** 3)).toBe("3.00 GB");
    expect(titleFromFileName("aula_03-filtros.pdf")).toBe("aula 03 filtros");
  });
});

describe("parseRange", () => {
  it("entende os pedidos que os players de vídeo fazem", () => {
    expect(parseRange(null, 1000)).toBeNull();
    expect(parseRange("bytes=0-", 1000)).toEqual({ start: 0, end: 999 });
    expect(parseRange("bytes=100-199", 1000)).toEqual({ start: 100, end: 199 });
    expect(parseRange("bytes=-100", 1000)).toEqual({ start: 900, end: 999 });
    expect(parseRange("bytes=900-5000", 1000)).toEqual({ start: 900, end: 999 });
  });

  it("recusa pedidos fora do arquivo", () => {
    expect(parseRange("bytes=1000-", 1000)).toBe("invalid");
    expect(parseRange("bytes=abc", 1000)).toBe("invalid");
  });
});
