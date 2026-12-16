import Link from "next/link";
import { cn } from "./cn";

/** Abas por link (`?aba=`): funcionam sem JavaScript e a aba sobrevive a um recarregamento. */
export function TabNav({
  label,
  tabs,
  current,
}: {
  label: string;
  tabs: { href: string; label: string; key: string; count?: number }[];
  current: string;
}) {
  return (
    <nav aria-label={label} className="mb-6 flex gap-6 overflow-x-auto border-b border-line">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          scroll={false}
          aria-current={current === t.key ? "page" : undefined}
          className={cn(
            "-mb-px flex min-h-11 shrink-0 items-center gap-1.5 border-b-2 pb-2.5 text-sm font-medium transition-colors",
            current === t.key
              ? "border-violet text-violet-strong"
              : "border-transparent text-ink-soft hover:text-ink",
          )}
        >
          {t.label}
          {t.count !== undefined && (
            <span className="tabular rounded bg-mist px-1.5 text-xs text-ink-soft">{t.count}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}
