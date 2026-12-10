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
          <p className="text-violet mb-2 font-mono text-xs tracking-widest uppercase">{eyebrow}</p>
        )}
        <h1 className="font-display text-ink text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>
        {description && <p className="text-ink-soft mt-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("border-line rounded-2xl border bg-white p-5 shadow-xs", className)}>
      {children}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="border-line rounded-2xl border border-dashed bg-white/60 p-8 text-center">
      <p className="font-display text-ink text-lg font-semibold">{title}</p>
      {children && <div className="text-ink-soft mt-2 text-sm">{children}</div>}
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
      <div className="bg-line/70 h-9 w-64 rounded-lg" />
      <div className="bg-line/60 h-4 w-96 max-w-full rounded" />
      <div className="grid gap-4 pt-4 sm:grid-cols-2">
        <div className="h-32 rounded-2xl bg-white" />
        <div className="h-32 rounded-2xl bg-white" />
      </div>
    </div>
  );
}
