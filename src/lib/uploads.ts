/** Tipos de arquivo aceitos nos materiais e nas entregas. */
const DOCUMENTS = [
  "pdf",
  "ppt",
  "pptx",
  "key",
  "odp",
  "doc",
  "docx",
  "odt",
  "txt",
  "md",
  "xls",
  "xlsx",
  "ods",
  "csv",
];
const IMAGES = ["png", "jpg", "jpeg", "gif", "webp"];
const CODE = ["zip", "ipynb", "py"];
const VIDEOS = ["mp4", "webm", "mov", "m4v"];
const AUDIO = ["mp3", "m4a"];

export const ALLOWED_EXTENSIONS = [...DOCUMENTS, ...IMAGES, ...CODE, ...VIDEOS, ...AUDIO] as const;
export const VIDEO_EXTENSIONS = VIDEOS;

/**
 * MIME pela extensão, nunca pelo que o navegador informa: assim um .html renomeado não
 * vira "video/mp4" e o tipo salvo é sempre um dos que conhecemos.
 */
const MIME: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  mp4: "video/mp4",
  m4v: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
};

/** Tipos que o navegador pode abrir direto; o resto é sempre baixado. */
const INLINE_MIME = new Set(Object.values(MIME));

export function fileExtension(name: string) {
  const ext = name.split(".").pop() ?? "";
  return ext === name ? "" : ext.toLowerCase();
}

export function isAllowedExtension(name: string) {
  return (ALLOWED_EXTENSIONS as readonly string[]).includes(fileExtension(name));
}

export function mimeForName(name: string) {
  return MIME[fileExtension(name)] ?? "application/octet-stream";
}

export function isVideoName(name: string | null | undefined) {
  return !!name && VIDEOS.includes(fileExtension(name));
}

export function isInlineMime(mime: string | null | undefined) {
  return !!mime && INLINE_MIME.has(mime);
}

export function contentDisposition(type: "inline" | "attachment", fileName: string) {
  const ascii = fileName.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  return `${type}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}

export function formatBytes(bytes: number | null | undefined) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

/** Título padrão a partir do nome do arquivo: "aula_03-filtros.pdf" → "aula 03 filtros". */
export function titleFromFileName(name: string) {
  const base = name
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return (base || name).slice(0, 160);
}

/**
 * Lê "Range: bytes=início-fim" para o vídeo poder avançar e voltar sem baixar tudo.
 * Devolve null para o arquivo inteiro e "invalid" para um pedido fora do arquivo.
 */
export function parseRange(header: string | null, size: number) {
  if (!header) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === "" && m[2] === "")) return "invalid" as const;
  let start: number;
  let end: number;
  if (m[1] === "") {
    start = Math.max(0, size - Number(m[2]));
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  if (start > end || start >= size) return "invalid" as const;
  return { start, end };
}
