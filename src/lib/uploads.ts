/** Extensões aceitas nos materiais. */
export const ALLOWED_EXTENSIONS = [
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
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "zip",
  "ipynb",
  "py",
  "mp4",
] as const;

/** Tipos que o navegador pode abrir direto; o resto é sempre baixado. */
const INLINE_MIME = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "video/mp4",
]);

export function fileExtension(name: string) {
  const ext = name.split(".").pop() ?? "";
  return ext === name ? "" : ext.toLowerCase();
}

export function isAllowedExtension(name: string) {
  return (ALLOWED_EXTENSIONS as readonly string[]).includes(fileExtension(name));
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
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
