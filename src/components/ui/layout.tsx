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
          <p className="mb-3 inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.2em] text-violet uppercase">
            <span aria-hidden className="h-px w-6 bg-linear-90 from-iris to-orchid" />
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        {description && <p className="mt-2 text-ink-soft">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

const cardTones = {
  default: "border-line bg-white shadow-soft",
  ink: "border-transparent bg-night text-white",
  brand: "brand-band border-transparent text-white",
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
  return <div className={cn("rounded-2xl border p-5", cardTones[tone], className)}>{children}</div>;
}

export function SectionTitle({
  children,
  action,
  id,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
  id?: string;
}) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <h2 id={id} className="font-display text-xl font-bold">
        {children}
      </h2>
      {action}
    </div>
  );
}

export function Stat({
  label,
  value,
  icon,
  hint,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  hint?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between text-sm text-ink-soft">
        {label}
        {icon && (
          <span className="grid size-9 place-items-center rounded-xl bg-violet/10 text-violet">
            {icon}
          </span>
        )}
      </div>
      <p className="mt-2 font-display text-3xl font-extrabold">{value}</p>
      {hint && <div className="mt-1 text-xs text-ink-soft">{hint}</div>}
    </div>
  );
}

export function EmptyState({
  title,
  icon,
  action,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white/70 px-6 py-10 text-center">
      {icon && (
        <span className="mb-3 grid size-12 place-items-center rounded-2xl bg-violet/10 text-violet">
          {icon}
        </span>
      )}
      <p className="font-display text-lg font-bold text-ink">{title}</p>
      {children && <div className="mt-1 max-w-md text-sm text-ink-soft">{children}</div>}
      {action && <div className="mt-4">{action}</div>}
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
    neutral: "bg-ink/5 text-ink-soft",
    iris: "bg-iris/10 text-iris",
    orchid: "bg-orchid/10 text-orchid",
    gold: "bg-gold/15 text-[#8a6614]",
    success: "bg-success/10 text-success",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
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
      <div className="grid gap-4 pt-4 sm:grid-cols-3">
        <div className="h-28 rounded-2xl bg-white" />
        <div className="h-28 rounded-2xl bg-white" />
        <div className="h-28 rounded-2xl bg-white" />
      </div>
    </div>
  );
}
