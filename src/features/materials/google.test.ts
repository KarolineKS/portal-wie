import { describe, expect, it } from "vitest";
import { googleLink } from "./google";

describe("googleLink", () => {
  it("reconhece pastas do Drive em vários formatos", () => {
    const expected = "https://drive.google.com/embeddedfolderview?id=1AbCdEfGhIjKlMn#list";
    expect(
      googleLink("https://drive.google.com/drive/folders/1AbCdEfGhIjKlMn?usp=sharing")?.embedUrl,
    ).toBe(expected);
    expect(googleLink("https://drive.google.com/drive/u/0/folders/1AbCdEfGhIjKlMn")?.embedUrl).toBe(
      expected,
    );
    expect(googleLink("https://drive.google.com/folders/1AbCdEfGhIjKlMn")?.kind).toBe("folder");
  });

  it("reconhece Apresentações, Documentos e Planilhas", () => {
    expect(
      googleLink("https://docs.google.com/presentation/d/1AbCdEfGhIjKlMn/edit#slide=id.p"),
    ).toMatchObject({
      kind: "slides",
      embedUrl: "https://docs.google.com/presentation/d/1AbCdEfGhIjKlMn/embed",
    });
    expect(googleLink("https://docs.google.com/document/d/1AbCdEfGhIjKlMn/edit")?.kind).toBe(
      "docs",
    );
    expect(googleLink("https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMn/edit")?.kind).toBe(
      "sheets",
    );
  });

  it("ignora o resto", () => {
    expect(googleLink("https://drive.google.com/file/d/1AbCdEfGhIjKlMn/view")).toBeNull();
    expect(googleLink("https://github.com/ada/repo")).toBeNull();
    expect(googleLink("https://docs.google.com.evil.io/document/d/1AbCdEfGhIjKlMn")).toBeNull();
  });
});
