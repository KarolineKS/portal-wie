import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { EmptyState, PageHeader } from "@/components/ui/layout";
import { EventTimeline } from "@/features/events/components/event-timeline";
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
        description="Aulas, oficinas e encontros. Depois que o evento acontece, os materiais ficam na página dele."
        actions={
          <Link href="/calendario" className={buttonClass("secondary")}>
            Ver calendário
          </Link>
        }
      />
      <section aria-labelledby="proximos" className="mb-12">
        <h2 id="proximos" className="mb-4 font-display text-xl font-bold">
          Próximos
        </h2>
        {upcoming.length ? (
          <EventTimeline items={mark(upcoming)} now={now} />
        ) : (
          <EmptyState title="Nenhum evento marcado por enquanto">
            Assim que a organização publicar um evento, ele aparece aqui.
          </EmptyState>
        )}
      </section>
      <section aria-labelledby="anteriores">
        <h2 id="anteriores" className="mb-4 font-display text-xl font-bold">
          Já aconteceram
        </h2>
        {past.length ? (
          <EventTimeline items={mark(past)} now={now} />
        ) : (
          <EmptyState title="Ainda não teve nenhum evento" />
        )}
      </section>
    </>
  );
}
