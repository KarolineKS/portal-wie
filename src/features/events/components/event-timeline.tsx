import Link from "next/link";
import { Badge } from "@/components/ui/layout";
import { cn } from "@/components/ui/cn";
import { formatEventRange } from "@/lib/dates";
import type { EventCardData } from "../queries";
import { eventPhase } from "../rules";

type Item = EventCardData & { materialCount?: number; attended?: boolean };

const dayFmt = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit" });
const monthFmt = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  month: "short",
});

/**
 * Agenda como um traço de circuito: cada evento é um terminal na linha,
 * como os pontos que saem do olho no logo da WIE.
 */
export function EventTimeline({ items, now }: { items: Item[]; now: Date }) {
  return (
    <ol className="relative ml-3 border-l-0">
      <span
        aria-hidden
        className="absolute top-2 bottom-2 left-0 w-0.5 rounded-full circuit-line"
      />
      {items.map((event) => {
        const phase = eventPhase(event, now);
        return (
          <li key={event.id} className="relative pb-6 pl-8 last:pb-0">
            <span
              aria-hidden
              className={cn(
                "absolute top-5 -left-[7px] size-4 rounded-full border-2 border-white ring-2",
                phase === "live" && "animate-pulse bg-orchid ring-orchid/40",
                phase === "upcoming" && "bg-iris ring-iris/30",
                phase === "past" && "bg-line ring-line",
              )}
            />
            <Link
              href={`/eventos/${event.id}`}
              className="group flex gap-4 rounded-2xl border border-line bg-white p-4 transition hover:-translate-y-0.5 hover:border-iris/50 hover:shadow-md"
            >
              <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-mist py-2 font-mono">
                <span className="text-xl leading-none font-semibold text-ink">
                  {dayFmt.format(event.startsAt)}
                </span>
                <span className="mt-1 text-[11px] text-violet uppercase">
                  {monthFmt.format(event.startsAt).replace(".", "")}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {phase === "live" && <Badge tone="orchid">Acontecendo agora</Badge>}
                  {event.attended && <Badge tone="success">Presença confirmada</Badge>}
                  {event.points > 0 && <Badge tone="gold">★ {event.points} pts</Badge>}
                  {!!event.materialCount && (
                    <Badge tone="iris">
                      {event.materialCount} {event.materialCount === 1 ? "material" : "materiais"}
                    </Badge>
                  )}
                </div>
                <p className="mt-1.5 font-display text-lg leading-snug font-bold text-ink group-hover:text-violet">
                  {event.title}
                </p>
                <p className="mt-0.5 text-sm text-ink-soft">
                  {formatEventRange(event.startsAt, event.endsAt)}
                  {event.location && ` · ${event.location}`}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
