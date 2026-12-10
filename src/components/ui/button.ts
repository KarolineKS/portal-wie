import { cn } from "./cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-violet",
  secondary: "border border-line bg-white text-ink hover:border-iris hover:text-iris",
  ghost: "text-ink-soft hover:bg-white hover:text-ink",
  danger: "border border-danger/30 bg-white text-danger hover:bg-danger hover:text-white",
};

/** Classes de botão, para usar tanto em `<button>` quanto em `<Link>`. */
export function buttonClass(variant: Variant = "primary", className?: string) {
  return cn(base, variants[variant], className);
}
