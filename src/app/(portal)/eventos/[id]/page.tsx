import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonClass } from "@/components/ui/button";
import { Badge, Card, EmptyState } from "@/components/ui/layout";
import { CheckinForm } from "@/features/events/components/checkin-form";
import { getEvent, hasAttended, listEventMaterials } from "@/features/events/queries";
import { eventPhase, googleCalendarUrl, isCheckinOpen } from "@/features/events/rules";
import { idSchema } from "@/features/events/schemas";
import { MaterialList } from "@/features/materials/components/material-list";
import { RecordingPlayer } from "@/features/materials/components/recording-player";
import { requireUser } from "@/lib/dal";
import { formatEventRange } from "@/lib/dates";

export const metadata: Metadata = { title: "Evento" };

export default async function EventPage({ params }: PageProps<"/eventos/[id]">) {
  const user = await requireUser();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();

  const event = await getEvent(id.data);
  if (!event) notFound();

  const [materials, attended] = await Promise.all([
    listEventMaterials(event.id),
    hasAttended(user.id, event.id),
  ]);
  const recordings = materials.filter((m) => m.kind === "recording");
  const files = materials.filter((m) => m.kind !== "recording");
  const now = new Date();
  const phase = eventPhase(event, now);
  const checkinAvailable = !!event.checkinCode && isCheckinOpen(event, now) && !attended;

  return (
    <article className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div>
        <Link href="/eventos" className="text-sm text-ink-soft hover:text-violet">
          ← Agenda
        </Link>
        <div className="mt-4 flex flex-wrap gap-2">
          {phase === "live" && <Badge tone="orchid">Acontecendo agora</Badge>}
          {phase === "past" && <Badge>Já aconteceu</Badge>}
          {event.points > 0 && <Badge tone="gold">★ {event.points} pts pela presença</Badge>}
          {attended && <Badge tone="success">Presença confirmada</Badge>}
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          {event.title}
        </h1>
        <p className="mt-2 font-mono text-sm text-violet">
          {formatEventRange(event.startsAt, event.endsAt)}
        </p>
        {event.location && <p className="mt-1 text-ink-soft">{event.location}</p>}

        {event.description && (
          <div className="mt-6 max-w-prose leading-relaxed whitespace-pre-line text-ink">
            {event.description}
          </div>
        )}

        <section aria-labelledby="materiais" className="mt-10">
          <h2 id="materiais" className="mb-4 font-display text-xl font-bold">
            Materiais
          </h2>
          {recordings.length > 0 && (
            <div className="mb-6 grid gap-4">
              {recordings.map((r) => (
                <RecordingPlayer key={r.id} title={r.title} url={r.url!} />
              ))}
            </div>
          )}
          {files.length > 0 && <MaterialList items={files} />}
          {materials.length === 0 && (
            <EmptyState title="Sem materiais ainda">
              {phase === "past"
                ? "A organização ainda não publicou os materiais desta aula."
                : "Slides, gravação e documentos aparecem aqui depois do evento."}
            </EmptyState>
          )}
        </section>
      </div>

      <aside className="flex flex-col gap-4">
        {phase !== "past" && (
          <Card className="flex flex-col gap-2">
            {event.meetingUrl && (
              <a
                href={event.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass("primary")}
              >
                Entrar na sala online
              </a>
            )}
            <a
              href={googleCalendarUrl(event)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass("secondary")}
            >
              Adicionar ao Google Agenda
            </a>
          </Card>
        )}
        {checkinAvailable && (
          <Card>
            <h2 className="mb-1 font-display text-lg font-bold">Check-in</h2>
            <p className="mb-4 text-sm text-ink-soft">
              Digite o código que a organização mostrar na aula para registrar presença.
            </p>
            <CheckinForm eventId={event.id} />
          </Card>
        )}
      </aside>
    </article>
  );
}
