import { cn } from "./cn";

type Variant = "primary" | "brand" | "secondary" | "glass" | "ghost" | "danger";

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 active:translate-y-px";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-white shadow-sm hover:bg-violet",
  brand:
    "bg-linear-90 from-iris via-violet to-orchid text-white shadow-md shadow-violet/25 hover:brightness-110",
  secondary:
    "border border-line bg-white text-ink shadow-xs hover:border-violet/40 hover:text-violet",
  glass: "border border-white/20 bg-white/10 text-white backdrop-blur hover:bg-white/20",
  ghost: "text-ink-soft hover:bg-ink/5 hover:text-ink",
  danger: "border border-danger/30 bg-white text-danger hover:bg-danger hover:text-white",
};

/** Classes de botão, para usar tanto em `<button>` quanto em `<Link>`. */
export function buttonClass(variant: Variant = "primary", className?: string) {
  return cn(base, variants[variant], className);
}
