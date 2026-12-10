import { CalendarDays, CalendarRange } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { EmptyState, PageHeader, SectionTitle } from "@/components/ui/layout";
import { EventList } from "@/features/events/components/event-card";
import {
  listAttendedEventIds,
  listPastEvents,
  listUpcomingEvents,
} from "@/features/events/queries";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Agenda" };

export default async function EventsPage() {
  const user = await requireUser();
  const [upcoming, past, attended] = await Promise.all([
    listUpcomingEvents(),
    listPastEvents(),
    listAttendedEventIds(user.id),
  ]);
  const now = new Date();
  const mark = <T extends { id: string }>(list: T[]) =>
    list.map((e) => ({ ...e, attended: attended.has(e.id) }));

  return (
    <>
      <PageHeader
        eyebrow="Agenda"
        title="Eventos do WIE"
        description="Aulas, oficinas e encontros. Depois que o evento acontece, os slides e a gravação ficam na página dele."
        actions={
          <Link href="/calendario" className={buttonClass("secondary")}>
            <CalendarRange className="size-4" aria-hidden /> Ver calendário
          </Link>
        }
      />
      <section aria-labelledby="proximos" className="mb-12">
        <SectionTitle id="proximos">Próximos</SectionTitle>
        {upcoming.length ? (
          <EventList items={mark(upcoming)} now={now} />
        ) : (
          <EmptyState
            title="Nenhum evento marcado por enquanto"
            icon={<CalendarDays className="size-6" />}
          >
            Assim que a organização publicar um evento, ele aparece aqui.
          </EmptyState>
        )}
      </section>
      <section aria-labelledby="anteriores">
        <SectionTitle id="anteriores">Já aconteceram</SectionTitle>
        {past.length ? (
          <EventList items={mark(past)} now={now} />
        ) : (
          <p className="text-sm text-ink-soft">Ainda não teve nenhum evento.</p>
        )}
      </section>
    </>
  );
}
