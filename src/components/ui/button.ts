import { cn } from "./cn";

type Variant = "primary" | "brand" | "secondary" | "light" | "glass" | "ghost" | "danger";

const base =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4";

const variants: Record<Variant, string> = {
  primary: "bg-violet text-white hover:bg-violet-strong",
  // "brand" e "primary" são a mesma ação principal; mantidos os dois nomes por compatibilidade.
  brand: "bg-violet text-white hover:bg-violet-strong",
  secondary: "border border-line-strong bg-white text-ink hover:bg-mist",
  light: "bg-white text-ink hover:bg-mist",
  glass: "border border-white/25 text-white hover:bg-white/10",
  ghost: "text-ink-soft hover:bg-mist hover:text-ink",
  danger: "border border-danger/30 bg-white text-danger hover:bg-danger/5",
};

/** Classes de botão, para usar tanto em `<button>` quanto em `<Link>`. */
export function buttonClass(variant: Variant = "primary", className?: string) {
  return cn(base, variants[variant], className);
}
