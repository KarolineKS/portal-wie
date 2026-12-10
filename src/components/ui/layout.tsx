import { cn } from "./cn";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-2 font-mono text-xs tracking-widest text-violet uppercase">{eyebrow}</p>
        )}
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        {description && <p className="mt-2 text-ink-soft">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

const cardTones = {
  default: "border-line bg-white",
  ink: "border-ink bg-ink text-white",
  danger: "border-danger/30 bg-white",
};

/** Use `tone` para trocar fundo/borda; sobrescrever via className gera conflito de classes. */
export function Card({
  className,
  tone = "default",
  children,
}: {
  className?: string;
  tone?: keyof typeof cardTones;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("rounded-2xl border p-5 shadow-xs", cardTones[tone], className)}>
      {children}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white/60 p-8 text-center">
      <p className="font-display text-lg font-semibold text-ink">{title}</p>
      {children && <div className="mt-2 text-sm text-ink-soft">{children}</div>}
    </div>
  );
}

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "iris" | "orchid" | "gold" | "success";
  children: React.ReactNode;
}) {
  const tones = {
    neutral: "bg-mist text-ink-soft",
    iris: "bg-iris/10 text-iris",
    orchid: "bg-orchid/10 text-orchid",
    gold: "bg-gold/15 text-[#8a6614]",
    success: "bg-success/10 text-success",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

export function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Carregando">
      <div className="h-9 w-64 rounded-lg bg-line/70" />
      <div className="h-4 w-96 max-w-full rounded bg-line/60" />
      <div className="grid gap-4 pt-4 sm:grid-cols-2">
        <div className="h-32 rounded-2xl bg-white" />
        <div className="h-32 rounded-2xl bg-white" />
      </div>
    </div>
  );
}
