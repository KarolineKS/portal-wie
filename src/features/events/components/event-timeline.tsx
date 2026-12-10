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
        className="circuit-line absolute top-2 bottom-2 left-0 w-0.5 rounded-full"
      />
      {items.map((event) => {
        const phase = eventPhase(event, now);
        return (
          <li key={event.id} className="relative pb-6 pl-8 last:pb-0">
            <span
              aria-hidden
              className={cn(
                "absolute top-5 -left-[7px] size-4 rounded-full border-2 border-white ring-2",
                phase === "live" && "bg-orchid ring-orchid/40 animate-pulse",
                phase === "upcoming" && "bg-iris ring-iris/30",
                phase === "past" && "bg-line ring-line",
              )}
            />
            <Link
              href={`/eventos/${event.id}`}
              className="group border-line hover:border-iris/50 flex gap-4 rounded-2xl border bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="bg-mist flex w-14 shrink-0 flex-col items-center justify-center rounded-xl py-2 font-mono">
                <span className="text-ink text-xl leading-none font-semibold">
                  {dayFmt.format(event.startsAt)}
                </span>
                <span className="text-violet mt-1 text-[11px] uppercase">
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
                <p className="font-display text-ink group-hover:text-violet mt-1.5 text-lg leading-snug font-bold">
                  {event.title}
                </p>
                <p className="text-ink-soft mt-0.5 text-sm">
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
