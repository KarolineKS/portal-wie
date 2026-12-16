import { cn } from "@/components/ui/cn";
import { getDateFormat } from "@/lib/timezone";

/** Data compacta: mês em cima, dia embaixo. Uma única borda, sem faixa colorida. */
export async function DateTile({
  date,
  tone = "light",
  className,
}: {
  date: Date;
  tone?: "light" | "dark";
  className?: string;
}) {
  const df = await getDateFormat();
  return (
    <div
      className={cn(
        "flex w-14 shrink-0 flex-col items-center rounded-lg border py-1.5 text-center",
        tone === "light" ? "border-violet/15 bg-violet/5" : "border-white/20",
        className,
      )}
    >
      <span
        className={cn(
          "text-[11px] font-medium uppercase",
          tone === "light" ? "text-violet" : "text-white/70",
        )}
      >
        {df.monthShort(date)}
      </span>
      <span className="tabular text-2xl leading-tight font-semibold">{df.day(date)}</span>
    </div>
  );
}
