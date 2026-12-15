import { cn } from "./cn";

/** Cabeçalho de página: título e, se precisar, uma linha de contexto e as ações. Sem rótulo acima. */
export function PageHeader({
  title,
  description,
  actions,
  eyebrow: _eyebrow,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** Obsoleto: o título já carrega a hierarquia. Mantido só para compatibilidade. */
  eyebrow?: string;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div className="max-w-2xl">
        <h1 className="font-display text-[clamp(1.85rem,3.5vw,2.5rem)] leading-tight font-bold tracking-[-0.02em] text-ink">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

const cardTones = {
  default: "border border-line bg-white",
  ink: "bg-night text-white",
  brand: "bg-violet text-white",
  danger: "border border-danger/25 bg-white",
};

/** Superfície com uma única definição de borda (sem sombra junto). */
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
    <div className={cn("rounded-(--radius-card) p-5", cardTones[tone], className)}>{children}</div>
  );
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
    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-4">
      <h2 id={id} className="font-display text-lg font-semibold tracking-tight text-ink">
        {children}
      </h2>
      {action}
    </div>
  );
}

/** Número com rótulo. O ícone, se houver, fica pequeno e na cor do texto. */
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
    <div className="rounded-(--radius-card) border border-line bg-white p-4">
      <div className="flex items-center gap-2 text-sm text-ink-soft">
        {icon && <span className="text-ink-faint [&_svg]:size-4">{icon}</span>}
        {label}
      </div>
      <p className="tabular mt-2 text-3xl font-semibold tracking-tight">{value}</p>
      {hint && (
        <div className="mt-1 text-xs text-ink-soft [&_a]:text-violet [&_a]:underline [&_a]:underline-offset-2">
          {hint}
        </div>
      )}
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
    <div className="flex flex-col items-start rounded-(--radius-card) border border-line bg-white px-6 py-7">
      <p className="flex items-center gap-2 font-medium text-ink">
        {icon && <span className="text-ink-faint [&_svg]:size-4">{icon}</span>}
        {title}
      </p>
      {children && <div className="mt-1 max-w-lg text-sm text-ink-soft">{children}</div>}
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
    neutral: "bg-mist text-ink-soft",
    iris: "bg-violet/8 text-violet",
    orchid: "bg-orchid/8 text-[#8f2aa0]",
    gold: "bg-gold/12 text-[#7a5a14]",
    success: "bg-success/10 text-success",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium whitespace-nowrap",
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
      <div className="h-8 w-56 rounded bg-mist" />
      <div className="h-4 w-80 max-w-full rounded bg-mist" />
      <div className="grid gap-3 pt-4 sm:grid-cols-3">
        <div className="h-20 rounded-(--radius-card) bg-mist" />
        <div className="h-20 rounded-(--radius-card) bg-mist" />
        <div className="h-20 rounded-(--radius-card) bg-mist" />
      </div>
    </div>
  );
}
