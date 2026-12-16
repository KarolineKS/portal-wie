import { ArrowLeft, ExternalLink, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonClass } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/layout";
import { SubmitButton } from "@/components/ui/submit-button";
import { TabNav } from "@/components/ui/tabs";
import { listActivitiesForEvent } from "@/features/activities/queries";
import {
  approveEvent,
  deleteEvent,
  markAttendance,
  unmarkAttendance,
  updateEvent,
} from "@/features/events/admin-actions";
import { EventForm } from "@/features/events/admin/event-form";
import { DateTile } from "@/features/events/components/date-tile";
import { getEvent, listEventMaterials, listMembersWithAttendance } from "@/features/events/queries";
import { checkinWindow, eventPhase } from "@/features/events/rules";
import { LivePanel } from "@/features/events/components/live-panel";
import { idSchema } from "@/features/events/schemas";
import { addMaterial } from "@/features/materials/actions";
import { MaterialForm } from "@/features/materials/components/material-form";
import { MaterialList } from "@/features/materials/components/material-list";
import { EventSpeakersForm } from "@/features/speakers/components/event-speakers-form";
import { listSpeakerCandidates, listSpeakersForEvent } from "@/features/speakers/queries";
import { requireAdmin } from "@/lib/dal";
import { env } from "@/lib/env";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Evento · Admin" };

const TABS = ["materiais", "presencas", "atividades", "dados"] as const;
type Tab = (typeof TABS)[number];

export default async function AdminEventPage({
  params,
  searchParams,
}: PageProps<"/admin/eventos/[id]">) {
  await requireAdmin();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const event = await getEvent(id.data);
  if (!event) notFound();
  const aba = (await searchParams).aba;
  const tab: Tab = TABS.includes(aba as Tab) ? (aba as Tab) : "materiais";

  const [df, materials, members, candidates, speakers, tasks] = await Promise.all([
    getDateFormat(),
    listEventMaterials(event.id),
    listMembersWithAttendance(event.id),
    listSpeakerCandidates(),
    listSpeakersForEvent(event.id),
    listActivitiesForEvent(event.id),
  ]);
  const present = members.filter((m) => m.attendedAt).length;
  const phase = eventPhase(event, new Date());
  const base = `/admin/eventos/${event.id}`;
  const window = checkinWindow(event);

  return (
    <>
      <Link
        href="/admin/eventos"
        className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden /> Eventos
      </Link>

      <header className="mt-4 mb-6 flex flex-wrap items-start gap-4">
        <DateTile date={event.startsAt} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-[1.75rem] leading-tight font-bold tracking-[-0.02em]">
              {event.title}
            </h1>
            {phase === "live" && <Badge tone="orchid">Acontecendo</Badge>}
            {phase === "past" && <Badge>Já aconteceu</Badge>}
            {event.status === "pending" && <Badge tone="gold">Em análise</Badge>}
          </div>
          <p className="mt-1 text-sm text-ink-soft">
            {df.eventRange(event.startsAt, event.endsAt)}
            {event.location && ` · ${event.location}`}
            {event.points > 0 && ` · ${event.points} pts pela presença`}
          </p>
        </div>
        <Link href={`/eventos/${event.id}`} className={buttonClass("secondary")}>
          Ver como participante <ExternalLink className="size-3.5" aria-hidden />
        </Link>
      </header>

      {event.status === "pending" && (
        <div className="mb-6 flex flex-wrap items-center gap-4 rounded-(--radius-card) border border-gold/40 bg-gold/10 px-4 py-3">
          <p className="min-w-0 flex-1 text-sm">
            <span className="font-medium">
              Lançada por {speakers.map((s) => s.name).join(", ") || "uma palestrante"}
            </span>{" "}
            e esperando aprovação. Só entra na agenda e no site depois de aprovada. Confira os
            pontos na aba “Dados e palestrantes”.
          </p>
          <form action={approveEvent.bind(null, event.id)}>
            <SubmitButton pendingLabel="Aprovando…">Aprovar e publicar</SubmitButton>
          </form>
        </div>
      )}

      <LivePanel
        eventId={event.id}
        meetingUrl={event.meetingUrl}
        checkinCode={event.checkinCode}
        checkinWindow={`Aceito de ${df.dateTime(window.opensAt)} até ${df.dateTime(window.closesAt)}.`}
      />

      <TabNav
        label="Seções do evento"
        current={tab}
        tabs={[
          { key: "materiais", label: "Gravação e materiais", href: base, count: materials.length },
          {
            key: "presencas",
            label: "Presenças",
            href: `${base}?aba=presencas`,
            count: present,
          },
          {
            key: "atividades",
            label: "Atividades",
            href: `${base}?aba=atividades`,
            count: tasks.length,
          },
          { key: "dados", label: "Dados e palestrantes", href: `${base}?aba=dados` },
        ]}
      />

      {tab === "materiais" && (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_18rem]">
          <Card className="space-y-5">
            {materials.length > 0 ? (
              <MaterialList items={materials} canDelete />
            ) : (
              <p className="text-sm text-ink-soft">
                Nada publicado ainda. A gravação e os slides aparecem na página da aula assim que
                você adicionar.
              </p>
            )}
            <MaterialForm
              action={addMaterial.bind(null, event.id)}
              eventId={event.id}
              maxMb={env().UPLOAD_MAX_MB}
              videoMaxMb={env().UPLOAD_VIDEO_MAX_MB}
            />
          </Card>
          <p className="text-sm leading-relaxed text-ink-soft">
            Gravações do Google Drive, YouTube ou Vimeo tocam direto na página da aula. Para o Meet,
            use o link do arquivo no Drive, não o link da sala.
          </p>
        </div>
      )}

      {tab === "presencas" && (
        <div className="max-w-3xl">
          <section aria-label="Lista de presença">
            <p className="mb-3 text-sm text-ink-soft">
              <span className="tabular font-medium text-ink">
                {present} de {members.length}
              </span>{" "}
              participantes com presença
            </p>
            {members.length === 0 ? (
              <p className="text-sm text-ink-soft">Nenhuma participante cadastrada.</p>
            ) : (
              <ul className="divide-y divide-line overflow-hidden rounded-(--radius-card) border border-line bg-white">
                {members.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 px-4 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{m.name}</span>
                      <span className="block truncate text-xs text-ink-soft">{m.email}</span>
                    </span>
                    {m.attendedAt && (
                      <Badge tone="success">
                        {m.method === "code" ? "Pelo código" : "Marcada pela organização"}
                      </Badge>
                    )}
                    <form
                      action={(m.attendedAt ? unmarkAttendance : markAttendance).bind(
                        null,
                        event.id,
                        m.id,
                      )}
                    >
                      <SubmitButton
                        variant={m.attendedAt ? "ghost" : "secondary"}
                        pendingLabel="…"
                        className="px-2.5 py-1 text-sm"
                      >
                        {m.attendedAt ? "Desmarcar" : "Marcar"}
                      </SubmitButton>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {tab === "atividades" && (
        <section aria-label="Atividades da aula" className="max-w-3xl">
          {tasks.length > 0 && (
            <ul className="mb-4 divide-y divide-line overflow-hidden rounded-(--radius-card) border border-line bg-white">
              {tasks.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/admin/atividades/${t.id}`}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-mist/60"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{t.title}</span>
                      <span className="block text-xs text-ink-soft">
                        {t.total} {t.total === 1 ? "entrega" : "entregas"}
                        {t.dueAt && ` · prazo ${df.dateTime(t.dueAt)}`}
                      </span>
                    </span>
                    {t.pending > 0 && <Badge tone="gold">{t.pending} para corrigir</Badge>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {tasks.length === 0 && (
            <p className="mb-4 text-sm text-ink-soft">Esta aula ainda não tem atividade.</p>
          )}
          <Link
            href={`/admin/atividades/nova?aula=${event.id}`}
            className={buttonClass("secondary")}
          >
            <Plus className="size-4" aria-hidden /> Nova atividade para esta aula
          </Link>
        </section>
      )}

      {tab === "dados" && (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
          <Card className="p-6">
            <EventForm
              zoneName={df.zoneName()}
              action={updateEvent.bind(null, event.id)}
              submitLabel="Salvar alterações"
              defaults={{
                title: event.title,
                description: event.description ?? "",
                location: event.location ?? "",
                meetingUrl: event.meetingUrl ?? "",
                date: df.toInput(event.startsAt).slice(0, 10),
                startTime: df.toInput(event.startsAt).slice(11),
                endTime: df.toInput(event.endsAt).slice(11),
                points: event.points,
                checkinCode: event.checkinCode ?? "",
              }}
            />
          </Card>
          <div className="space-y-6">
            <Card className="p-5">
              <h2 className="text-sm font-semibold">Palestrantes</h2>
              <p className="mt-0.5 mb-3 text-xs text-ink-soft">
                Publicam material, respondem perguntas e corrigem as entregas desta aula.
              </p>
              <EventSpeakersForm
                eventId={event.id}
                candidates={candidates}
                selected={speakers.map((s) => s.id)}
              />
            </Card>
            <section className="rounded-(--radius-card) border border-danger/25 p-5">
              <h2 className="text-sm font-semibold text-danger">Excluir evento</h2>
              <p className="mt-0.5 mb-3 text-xs text-ink-soft">
                Apaga o evento, os materiais e os pontos de presença. Não dá para desfazer.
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
            </section>
          </div>
        </div>
      )}
    </>
  );
}
