/**
 * Links do Google que viram prévia dentro da página da aula.
 * Pastas do Drive mostram a lista de arquivos; Docs, Apresentações e Planilhas mostram o documento.
 */
export type GoogleKind = "folder" | "slides" | "docs" | "sheets" | "forms";

export type GoogleLink = { kind: GoogleKind; label: string; embedUrl: string };

const ID = /^[\w-]{10,100}$/;

export function googleLink(url: string): GoogleLink | null {
  if (!URL.canParse(url)) return null;
  const u = new URL(url);
  const host = u.hostname;

  if (host === "drive.google.com") {
    const folder = /^\/(?:drive\/(?:u\/\d+\/)?)?folders\/([\w-]+)/.exec(u.pathname)?.[1];
    if (folder && ID.test(folder)) {
      return {
        kind: "folder",
        label: "Pasta do Google Drive",
        embedUrl: `https://drive.google.com/embeddedfolderview?id=${folder}#list`,
      };
    }
    return null;
  }

  if (host === "docs.google.com") {
    const m = /^\/(presentation|document|spreadsheets|forms)\/d\/(?:e\/)?([\w-]+)/.exec(u.pathname);
    if (!m || !ID.test(m[2])) return null;
    const [, type, id] = m;
    if (type === "presentation")
      return {
        kind: "slides",
        label: "Apresentação Google",
        embedUrl: `https://docs.google.com/presentation/d/${id}/embed`,
      };
    if (type === "document")
      return {
        kind: "docs",
        label: "Documento Google",
        embedUrl: `https://docs.google.com/document/d/${id}/preview`,
      };
    if (type === "spreadsheets")
      return {
        kind: "sheets",
        label: "Planilha Google",
        embedUrl: `https://docs.google.com/spreadsheets/d/${id}/preview`,
      };
    return {
      kind: "forms",
      label: "Formulário Google",
      embedUrl: `https://docs.google.com/forms/d/${id}/viewform?embedded=true`,
    };
  }
  return null;
}
