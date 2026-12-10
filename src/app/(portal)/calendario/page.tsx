import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { EmptyState, PageHeader } from "@/components/ui/layout";
import { EventList } from "@/features/events/components/event-card";
import { listEventsBetween } from "@/features/events/queries";
import { requireUser } from "@/lib/dal";
import {
  currentYearMonth,
  dayKey,
  formatMonthTitle,
  formatTime,
  formatYearMonth,
  monthGrid,
  monthGridRange,
  parseYearMonth,
  shiftMonth,
} from "@/lib/dates";

export const metadata: Metadata = { title: "Calendário" };

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export default async function CalendarPage({ searchParams }: PageProps<"/calendario">) {
  await requireUser();
  const { mes } = await searchParams;
  const now = new Date();
  const { year, month } =
    parseYearMonth(typeof mes === "string" ? mes : null) ?? currentYearMonth(now);

  const { start, end } = monthGridRange(year, month);
  const events = await listEventsBetween(start, end);
  const byDay = new Map<string, typeof events>();
  for (const event of events) {
    const key = dayKey(event.startsAt);
    byDay.set(key, [...(byDay.get(key) ?? []), event]);
  }

  const prev = shiftMonth(year, month, -1);
  const next = shiftMonth(year, month, 1);
  const today = dayKey(now);
  const monthPrefix = formatYearMonth(year, month);
  const monthEvents = events.filter((e) => dayKey(e.startsAt).startsWith(monthPrefix));

  return (
    <>
      <PageHeader
        eyebrow="Calendário"
        title={formatMonthTitle(year, month)}
        actions={
          <>
            <Link
              href={`/calendario?mes=${formatYearMonth(prev.year, prev.month)}`}
              className={buttonClass("secondary")}
              aria-label="Mês anterior"
            >
              ←
            </Link>
            <Link href="/calendario" className={buttonClass("secondary")}>
              Hoje
            </Link>
            <Link
              href={`/calendario?mes=${formatYearMonth(next.year, next.month)}`}
              className={buttonClass("secondary")}
              aria-label="Próximo mês"
            >
              →
            </Link>
          </>
        }
      />

      <div className="hidden overflow-hidden rounded-3xl border border-line bg-line shadow-xs md:block">
        <div className="grid grid-cols-7 gap-px">
          {WEEKDAYS.map((d) => (
            <div
              key={d}
              className="bg-mist px-2 py-2 text-center font-mono text-xs text-ink-soft uppercase"
            >
              {d}
            </div>
          ))}
          {monthGrid(year, month)
            .flat()
            .map((day) => (
              <div
                key={day.key}
                className={cn(
                  "min-h-32 bg-white p-2",
                  !day.inMonth && "bg-white/60 text-ink-soft/50",
                )}
              >
                <span
                  className={cn(
                    "inline-grid size-7 place-items-center rounded-full font-mono text-sm",
                    day.key === today && "bg-violet font-bold text-white",
                  )}
                >
                  {day.day}
                </span>
                <ul className="mt-1 space-y-1">
                  {byDay.get(day.key)?.map((event) => (
                    <li key={event.id}>
                      <Link
                        href={`/eventos/${event.id}`}
                        className="block truncate rounded-lg border-l-2 border-violet bg-violet/8 px-2 py-1 text-xs font-medium text-ink hover:bg-violet hover:text-white"
                      >
                        <span className="font-mono">{formatTime(event.startsAt)}</span>{" "}
                        {event.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      </div>

      <div className="md:hidden">
        {monthEvents.length ? (
          <EventList items={monthEvents} now={now} />
        ) : (
          <EmptyState title="Nenhum evento neste mês" />
        )}
      </div>
    </>
  );
}
