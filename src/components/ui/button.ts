import { cn } from "./cn";

type Variant = "primary" | "brand" | "secondary" | "light" | "glass" | "ghost" | "danger";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 active:translate-y-px";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-white shadow-sm hover:bg-violet",
  brand: "bg-violet text-white shadow-sm hover:bg-[#4c33a8]",
  secondary:
    "border border-line bg-white text-ink shadow-xs hover:border-violet/40 hover:text-violet",
  light: "bg-white text-ink shadow-sm hover:bg-mist",
  glass: "border border-white/20 bg-white/10 text-white backdrop-blur hover:bg-white/20",
  ghost: "text-ink-soft hover:bg-ink/5 hover:text-ink",
  danger: "border border-danger/30 bg-white text-danger hover:bg-danger hover:text-white",
};

/** Classes de botão, para usar tanto em `<button>` quanto em `<Link>`. */
export function buttonClass(variant: Variant = "primary", className?: string) {
  return cn(base, variants[variant], className);
}
