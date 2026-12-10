import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonClass } from "@/components/ui/button";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/layout";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  deleteEvent,
  markAttendance,
  regenerateCheckinCode,
  unmarkAttendance,
  updateEvent,
} from "@/features/events/admin-actions";
import { EventForm } from "@/features/events/admin/event-form";
import { getEvent, listEventMaterials, listMembersWithAttendance } from "@/features/events/queries";
import { idSchema } from "@/features/events/schemas";
import { addMaterial } from "@/features/materials/actions";
import { MaterialForm } from "@/features/materials/components/material-form";
import { MaterialList } from "@/features/materials/components/material-list";
import { EventSpeakersForm } from "@/features/speakers/components/event-speakers-form";
import { listSpeakerCandidates, listSpeakersForEvent } from "@/features/speakers/queries";
import { requireAdmin } from "@/lib/dal";
import { toLocalInputValue } from "@/lib/dates";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Editar evento · Admin" };

export default async function AdminEventPage({ params }: PageProps<"/admin/eventos/[id]">) {
  await requireAdmin();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const event = await getEvent(id.data);
  if (!event) notFound();

  const [materials, members, candidates, speakers] = await Promise.all([
    listEventMaterials(event.id),
    listMembersWithAttendance(event.id),
    listSpeakerCandidates(),
    listSpeakersForEvent(event.id),
  ]);
  const present = members.filter((m) => m.attendedAt).length;

  return (
    <>
      <PageHeader
        eyebrow="Eventos e aulas"
        title={event.title}
        actions={
          <>
            <Link
              href={`/admin/atividades/nova?aula=${event.id}`}
              className={buttonClass("secondary")}
            >
              Nova atividade para esta aula
            </Link>
            <Link href={`/eventos/${event.id}`} className={buttonClass("secondary")}>
              Ver como participante
            </Link>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_24rem]">
        <div className="flex flex-col gap-6">
          <Card>
            <h2 className="mb-1 font-display text-lg font-bold">Gravação e materiais</h2>
            <p className="mb-4 text-sm text-ink-soft">
              Aparecem na página da aula para todas as participantes. Gravações do YouTube, Drive ou
              Vimeo tocam direto na página.
            </p>
            {materials.length > 0 && (
              <div className="mb-6">
                <MaterialList items={materials} canDelete />
              </div>
            )}
            <MaterialForm
              action={addMaterial.bind(null, event.id)}
              eventId={event.id}
              maxMb={env().UPLOAD_MAX_MB}
              videoMaxMb={env().UPLOAD_VIDEO_MAX_MB}
            />
          </Card>
          <details
            className="group rounded-2xl border border-line bg-white shadow-xs"
            open={!materials.length && event.startsAt > new Date()}
          >
            <summary className="flex cursor-pointer list-none items-center justify-between p-5 font-display text-lg font-bold">
              Dados do evento
              <span className="text-sm font-semibold text-violet group-open:hidden">Editar</span>
            </summary>
            <div className="border-t border-line p-5">
              <EventForm
                action={updateEvent.bind(null, event.id)}
                submitLabel="Salvar alterações"
                defaults={{
                  title: event.title,
                  description: event.description ?? "",
                  location: event.location ?? "",
                  meetingUrl: event.meetingUrl ?? "",
                  date: toLocalInputValue(event.startsAt).slice(0, 10),
                  startTime: toLocalInputValue(event.startsAt).slice(11),
                  endTime: toLocalInputValue(event.endsAt).slice(11),
                  points: event.points,
                  checkinCode: event.checkinCode ?? "",
                }}
              />
            </div>
          </details>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <h2 className="mb-1 font-display text-lg font-bold">Palestrantes</h2>
            <p className="mb-3 text-sm text-ink-soft">
              Elas publicam slides e gravação e respondem às perguntas desta aula.
            </p>
            <EventSpeakersForm
              eventId={event.id}
              candidates={candidates}
              selected={speakers.map((s) => s.id)}
            />
          </Card>
          <Card>
            <h2 className="font-display text-lg font-bold">Check-in</h2>
            <p className="mt-3 font-mono text-4xl font-semibold tracking-[0.2em] text-ink">
              {event.checkinCode ?? "—"}
            </p>
            <p className="mt-2 text-sm text-ink-soft">
              Mostre este código na aula. O check-in abre 30 min antes do início e fecha 24 h depois
              do fim.
            </p>
            <form action={regenerateCheckinCode.bind(null, event.id)} className="mt-4">
              <SubmitButton variant="secondary" pendingLabel="Gerando…">
                {event.checkinCode ? "Gerar novo código" : "Gerar código"}
              </SubmitButton>
            </form>
          </Card>
          <Card>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="font-display text-lg font-bold">Presenças</h2>
              <span className="font-mono text-sm text-ink-soft">
                {present}/{members.length}
              </span>
            </div>
            {members.length === 0 ? (
              <EmptyState title="Nenhuma participante cadastrada" />
            ) : (
              <ul className="-mx-2 max-h-[28rem] divide-y divide-line overflow-y-auto">
                {members.map((m) => (
                  <li key={m.id} className="flex items-center gap-2 px-2 py-2">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{m.name}</span>
                      {m.attendedAt && (
                        <Badge tone="success">
                          {m.method === "code" ? "via código" : "marcada pela admin"}
                        </Badge>
                      )}
                    </span>
                    <form
                      action={(m.attendedAt ? unmarkAttendance : markAttendance).bind(
                        null,
                        event.id,
                        m.id,
                      )}
                    >
                      <SubmitButton variant={m.attendedAt ? "ghost" : "secondary"} pendingLabel="…">
                        {m.attendedAt ? "Desmarcar" : "Marcar presença"}
                      </SubmitButton>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card tone="danger">
            <h2 className="font-display text-lg font-bold text-danger">Excluir evento</h2>
            <p className="mt-1 mb-4 text-sm text-ink-soft">
              Remove o evento, os materiais e os pontos de presença dele.
            </p>
            <form action={deleteEvent.bind(null, event.id)}>
              <SubmitButton
                variant="danger"
                pendingLabel="Excluindo…"
                confirm="Excluir este evento e tudo ligado a ele?"
              >
                Excluir evento
              </SubmitButton>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
