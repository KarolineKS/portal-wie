import { ExternalLink, PlayCircle } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { isDriveLink, videoEmbedUrl } from "../video";

/** Gravação com player embutido (YouTube, Drive, Vimeo) ou botão para abrir o link. */
export function RecordingPlayer({ title, url }: { title: string; url: string }) {
  const embed = videoEmbedUrl(url);
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      {embed ? (
        <div className="aspect-video bg-ink">
          <iframe
            src={embed}
            title={title}
            className="size-full"
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      ) : (
        <div className="grid aspect-video place-items-center brand-band">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass("secondary", "px-5 py-2.5")}
          >
            <PlayCircle className="size-5" aria-hidden /> Assistir gravação
          </a>
        </div>
      )}
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm">
        <span className="flex flex-1 items-center gap-2 font-semibold">
          <PlayCircle className="size-4 text-orchid" aria-hidden />
          {title}
        </span>
        {embed && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-violet hover:underline"
          >
            {isDriveLink(url) ? "Abrir no Google Drive" : "Abrir em outra aba"}
            <ExternalLink className="size-3" aria-hidden />
          </a>
        )}
      </figcaption>
      {embed && isDriveLink(url) && (
        <p className="border-t border-line px-4 py-2 text-xs text-ink-soft">
          O vídeo não carregou? Abra no Google Drive. Se pedir acesso, avise a organização para
          liberar o link.
        </p>
      )}
    </figure>
  );
}
