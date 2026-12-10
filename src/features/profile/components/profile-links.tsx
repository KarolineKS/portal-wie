import { ExternalLink, Globe, GraduationCap } from "lucide-react";
import { cn } from "@/components/ui/cn";

export type ProfileLinksData = {
  linkedinUrl: string | null;
  lattesUrl: string | null;
  githubUrl: string | null;
  websiteUrl: string | null;
};

// Ícones de marca desenhados aqui, porque o lucide não inclui marcas.
function LinkedinIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm7 0h3.8v1.5h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4v-11Z" />
    </svg>
  );
}
function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

const LINKS = [
  { key: "linkedinUrl", label: "LinkedIn", Icon: LinkedinIcon, tone: "text-[#0a66c2]" },
  { key: "lattesUrl", label: "Lattes", Icon: GraduationCap, tone: "text-[#2e7d32]" },
  { key: "githubUrl", label: "GitHub", Icon: GithubIcon, tone: "text-ink" },
  { key: "websiteUrl", label: "Site", Icon: Globe, tone: "text-violet" },
] as const;

export function hasProfileLinks(p: ProfileLinksData) {
  return LINKS.some((l) => !!p[l.key]);
}

/** Botões com os links públicos do perfil. Não renderiza nada se não houver link. */
export function ProfileLinks({
  profile,
  size = "md",
}: {
  profile: ProfileLinksData;
  size?: "sm" | "md";
}) {
  const items = LINKS.filter((l) => profile[l.key]);
  if (!items.length) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map(({ key, label, Icon, tone }) => (
        <li key={key}>
          <a
            href={profile[key]!}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border border-line bg-white font-semibold transition hover:border-violet/50 hover:shadow-sm",
              size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm",
            )}
          >
            <Icon className={cn(size === "sm" ? "size-3.5" : "size-4", tone)} />
            {label}
            <ExternalLink className="size-3 text-ink-soft/60" aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}
