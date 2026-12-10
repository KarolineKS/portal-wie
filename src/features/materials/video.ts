/**
 * Converte o link de uma gravação no endereço do player embutido.
 * Aceita YouTube (vídeo, live, shorts, youtu.be), Google Drive e Vimeo.
 * Devolve null para outros sites: aí a página mostra só o botão "Assistir".
 */
export function videoEmbedUrl(url: string): string | null {
  if (!URL.canParse(url)) return null;
  const u = new URL(url);
  const host = u.hostname.replace(/^(www|m)\./, "");
  const id = (value: string | undefined | null) =>
    value && /^[\w-]{6,64}$/.test(value) ? value : null;

  if (host === "youtu.be") {
    const v = id(u.pathname.slice(1));
    return v ? `https://www.youtube-nocookie.com/embed/${v}` : null;
  }
  if (host === "youtube.com") {
    const [, kind, rest] = u.pathname.split("/");
    const v =
      kind === "watch"
        ? id(u.searchParams.get("v"))
        : ["live", "shorts", "embed"].includes(kind)
          ? id(rest)
          : null;
    return v ? `https://www.youtube-nocookie.com/embed/${v}` : null;
  }
  if (host === "drive.google.com") {
    const m = /^\/file\/d\/([\w-]+)/.exec(u.pathname);
    const v = id(m?.[1]);
    return v ? `https://drive.google.com/file/d/${v}/preview` : null;
  }
  if (host === "vimeo.com") {
    const v = /^\/(\d+)/.exec(u.pathname)?.[1];
    return v ? `https://player.vimeo.com/video/${v}` : null;
  }
  return null;
}
