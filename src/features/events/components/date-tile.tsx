import { cn } from "@/components/ui/cn";
import { APP_TIMEZONE } from "@/lib/dates";

const day = new Intl.DateTimeFormat("pt-BR", { timeZone: APP_TIMEZONE, day: "2-digit" });
const month = new Intl.DateTimeFormat("pt-BR", { timeZone: APP_TIMEZONE, month: "short" });
const weekday = new Intl.DateTimeFormat("pt-BR", { timeZone: APP_TIMEZONE, weekday: "short" });

/** Bloco de data no estilo de calendário (Sympla, Even3). */
export function DateTile({
  date,
  tone = "light",
  className,
}: {
  date: Date;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex w-16 shrink-0 flex-col items-center overflow-hidden rounded-2xl text-center",
        tone === "light" ? "bg-white ring-1 ring-line" : "bg-white/10 ring-1 ring-white/15",
        className,
      )}
    >
      <span
        className={cn(
          "w-full py-1 font-mono text-[10px] font-semibold tracking-wider uppercase",
          tone === "light" ? "bg-violet text-white" : "bg-gold text-night",
        )}
      >
        {month.format(date).replace(".", "")}
      </span>
      <span className="pt-1 font-display text-2xl leading-none font-extrabold">
        {day.format(date)}
      </span>
      <span
        className={cn(
          "pb-1.5 text-[11px] capitalize",
          tone === "light" ? "text-ink-soft" : "text-white/60",
        )}
      >
        {weekday.format(date).replace(".", "")}
      </span>
    </div>
  );
}
