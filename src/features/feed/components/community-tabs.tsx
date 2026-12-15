import Link from "next/link";
import { cn } from "@/components/ui/cn";

const TABS = [
  { href: "/comunidade", label: "Publicações", key: "feed" },
  { href: "/comunidade/membros", label: "Participantes", key: "members" },
] as const;

/** Cabeçalho das duas telas da comunidade, com abas sublinhadas. */
export function CommunityHeader({
  current,
  description,
}: {
  current: (typeof TABS)[number]["key"];
  description: React.ReactNode;
}) {
  return (
    <header className="mb-8 border-b border-line">
      <h1 className="font-display text-[clamp(1.85rem,3.5vw,2.5rem)] leading-tight font-bold tracking-[-0.02em]">
        Comunidade
      </h1>
      <p className="mt-1.5 max-w-2xl text-[0.9375rem] text-ink-soft">{description}</p>
      <nav aria-label="Comunidade" className="mt-5 flex gap-6">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            aria-current={current === t.key ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 pb-2.5 text-sm font-medium transition-colors",
              current === t.key
                ? "border-violet text-violet-strong"
                : "border-transparent text-ink-soft hover:text-ink",
            )}
          >
            {t.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
