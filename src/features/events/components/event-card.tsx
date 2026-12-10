import { CheckCircle2, ChevronRight, FileText, MapPin, Star } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/layout";
import { formatTime } from "@/lib/dates";
import type { EventCardData } from "../queries";
import { eventPhase } from "../rules";
import { DateTile } from "./date-tile";

export type EventListItem = EventCardData & { materialCount?: number; attended?: boolean };

/** Linha de evento: data à esquerda, título e detalhes, selos de status. */
export function EventRow({ event, now }: { event: EventListItem; now: Date }) {
  const phase = eventPhase(event, now);
  return (
    <li>
      <Link
        href={`/eventos/${event.id}`}
        className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-3 pr-4 transition hover:border-violet/40 hover:shadow-md hover:shadow-violet/5"
      >
        <DateTile date={event.startsAt} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-bold group-hover:text-violet sm:text-lg">
            {event.title}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
            <span>
              {formatTime(event.startsAt)}–{formatTime(event.endsAt)}
            </span>
            {event.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden />
                {event.location}
              </span>
            )}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {phase === "live" && <Badge tone="orchid">● Acontecendo agora</Badge>}
            {event.attended && (
              <Badge tone="success">
                <CheckCircle2 className="size-3" aria-hidden /> Presença confirmada
              </Badge>
            )}
            {event.points > 0 && (
              <Badge tone="gold">
                <Star className="size-3 fill-current" aria-hidden /> {event.points} pts
              </Badge>
            )}
            {!!event.materialCount && (
              <Badge tone="iris">
                <FileText className="size-3" aria-hidden /> {event.materialCount}{" "}
                {event.materialCount === 1 ? "material" : "materiais"}
              </Badge>
            )}
          </div>
        </div>
        <ChevronRight
          className="size-5 shrink-0 text-ink-soft/40 group-hover:text-violet"
          aria-hidden
        />
      </Link>
    </li>
  );
}

export function EventList({ items, now }: { items: EventListItem[]; now: Date }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((e) => (
        <EventRow key={e.id} event={e} now={now} />
      ))}
    </ul>
  );
}
