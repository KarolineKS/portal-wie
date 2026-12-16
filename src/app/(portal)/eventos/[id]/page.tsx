import {
  ArrowLeft,
  CalendarPlus,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  PlayCircle,
  Star,
  Video,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonClass } from "@/components/ui/button";
import { Badge, Card, EmptyState, SectionTitle } from "@/components/ui/layout";
import { ActivityList } from "@/features/activities/components/activity-list";
import { listActivitiesForUser } from "@/features/activities/queries";
import { canManageEvent } from "@/features/speakers/access";
import { QuestionsPanel } from "@/features/speakers/components/questions-panel";
import { SpeakerCard } from "@/features/speakers/components/speaker-card";
import { listQuestions, listSpeakersForEvent } from "@/features/speakers/queries";
import { CheckinForm } from "@/features/events/components/checkin-form";
import { DateTile } from "@/features/events/components/date-tile";
import { getEvent, hasAttended, listEventMaterials } from "@/features/events/queries";
import {
  checkinWindow,
  eventPhase,
  googleCalendarUrl,
  isCheckinOpen,
} from "@/features/events/rules";
import { idSchema } from "@/features/events/schemas";
import { MaterialList } from "@/features/materials/components/material-list";
import { MaterialPreview, hasPreview } from "@/features/materials/components/material-previews";
import { isVideoName } from "@/lib/uploads";
import { isParticipant } from "@/features/members/access";
import { requireUser } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Aula" };

export default async function EventPage({ params }: PageProps<"/eventos/[id]">) {
  const df = await getDateFormat();
  const user = await requireUser();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();

  const event = await getEvent(id.data);
  if (!event) notFound();
  // Palestra em análise: só a organização e a palestrante dela enxergam.
  if (event.status === "pending" && !(await canManageEvent(user, event.id))) notFound();

  const [materials, attended, tasks, speakers, questions] = await Promise.all([
    listEventMaterials(event.id),
    hasAttended(user.id, event.id),
    listActivitiesForUser(user.id, event.id),
    listSpeakersForEvent(event.id),
    listQuestions(event.id),
  ]);
  const manages = await canManageEvent(user, event.id);
  const videos = materials.filter(
    (m) => m.kind === "recording" || (m.kind === "file" && isVideoName(m.fileName)),
  );
  const previews = materials.filter((m) => !videos.includes(m) && hasPreview(m));
  const files = materials.filter((m) => !videos.includes(m));
  const now = new Date();
  const phase = eventPhase(event, now);
  const checkinAvailable = !!event.checkinCode && isCheckinOpen(event, now) && !attended;
  const opensLater = !!event.checkinCode && !attended && now < checkinWindow(event).opensAt;
  const competes = isParticipant(user);

  return (
    <article>
      <Link
        href="/eventos"
        className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-violet"
      >
        <ArrowLeft className="size-4" aria-hidden /> Agenda
      </Link>

      <header className="mt-4 border-b border-line pb-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <DateTile date={event.startsAt} className="w-16" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap gap-2">
              {phase === "live" && <Badge tone="orchid">● Acontecendo agora</Badge>}
              {phase === "past" && <Badge>Já aconteceu</Badge>}
              {attended && (
                <Badge tone="success">
                  <CheckCircle2 className="size-3" aria-hidden /> Presença confirmada
                </Badge>
              )}
            </div>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {event.title}
            </h1>
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4" aria-hidden />{" "}
                {df.eventRange(event.startsAt, event.endsAt)}
                <span className="text-ink-faint">({df.zoneName()})</span>
              </span>
              {event.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-4" aria-hidden /> {event.location}
                </span>
              )}
              {event.points > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <Star className="size-4" aria-hidden /> {event.points} pts pela presença
                </span>
              )}
            </p>
          </div>
          {phase !== "past" && (
            <div className="flex flex-wrap gap-2 sm:flex-col">
              {event.meetingUrl && (
                <a
                  href={event.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass("brand")}
                >
                  <Video className="size-4" aria-hidden /> Entrar na sala
                </a>
              )}
              <a
                href={googleCalendarUrl(event)}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass("secondary")}
              >
                <CalendarPlus className="size-4" aria-hidden /> Google Agenda
              </a>
            </div>
          )}
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-10">
          {videos.length > 0 && (
            <section aria-labelledby="gravacao">
              <SectionTitle id="gravacao">
                {videos.length > 1 ? "Gravações" : "Gravação"}
              </SectionTitle>
              <div className="grid gap-4">
                {videos.map((v) => (
                  <MaterialPreview key={v.id} m={v} />
                ))}
              </div>
            </section>
          )}

          <section aria-labelledby="materiais">
            <SectionTitle id="materiais">Materiais da aula</SectionTitle>
            {files.length > 0 ? (
              <div className="space-y-4">
                <MaterialList items={files} />
                {previews.map((m) => (
                  <MaterialPreview key={m.id} m={m} />
                ))}
              </div>
            ) : (
              <EmptyState
                title={videos.length ? "Sem arquivos nesta aula" : "Sem materiais ainda"}
                icon={
                  phase === "past" ? (
                    <FileText className="size-6" />
                  ) : (
                    <PlayCircle className="size-6" />
                  )
                }
              >
                {phase === "past"
                  ? "A organização ainda não publicou slides ou documentos desta aula."
                  : "Slides, gravação e documentos aparecem aqui depois do evento."}
              </EmptyState>
            )}
          </section>

          {tasks.length > 0 && (
            <section aria-labelledby="atividades">
              <SectionTitle id="atividades">Atividades da aula</SectionTitle>
              <ActivityList items={tasks} now={now} />
            </section>
          )}

          <section aria-labelledby="perguntas">
            <SectionTitle id="perguntas">Perguntas</SectionTitle>
            <QuestionsPanel
              eventId={event.id}
              questions={questions}
              viewerId={user.id}
              canAnswer={manages}
            />
          </section>

          {event.description && (
            <section aria-labelledby="sobre">
              <SectionTitle id="sobre">Sobre</SectionTitle>
              <div className="max-w-prose leading-relaxed whitespace-pre-line">
                {event.description}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-4">
          {speakers.length > 0 && (
            <section aria-labelledby="palestrantes" className="space-y-3">
              <h2 id="palestrantes" className="text-sm font-semibold text-ink-soft">
                {speakers.length > 1 ? "Palestrantes" : "Palestrante"}
              </h2>
              {speakers.map((s) => (
                <SpeakerCard key={s.id} speaker={s} />
              ))}
            </section>
          )}
          {competes && opensLater && (
            <Card className="p-5">
              <h2 className="font-semibold">Check-in</h2>
              <p className="mt-1 text-sm text-ink-soft">
                O código é mostrado durante a aula. O campo para digitar abre aqui às{" "}
                {df.dateTime(checkinWindow(event).opensAt)}.
              </p>
            </Card>
          )}
          {competes && checkinAvailable && (
            <Card className="border-violet/30 ring-4 ring-violet/10">
              <h2 className="font-display text-lg font-bold">Marque sua presença</h2>
              <p className="mt-1 mb-4 text-sm text-ink-soft">
                Digite o código que a organização mostrar na aula
                {event.points > 0 ? ` e ganhe ${event.points} pontos` : ""}.
              </p>
              <CheckinForm eventId={event.id} />
            </Card>
          )}
          {attended && (
            <Card>
              <p className="flex items-center gap-2 font-semibold text-success">
                <CheckCircle2 className="size-5" aria-hidden /> Você esteve nesta aula
              </p>
              {event.points > 0 && (
                <p className="mt-1 text-sm text-ink-soft">+{event.points} pontos no seu extrato.</p>
              )}
            </Card>
          )}
          {user.role === "admin" && (
            <Link
              href={`/admin/eventos/${event.id}`}
              className={buttonClass("secondary", "w-full")}
            >
              Editar no admin
            </Link>
          )}
        </aside>
      </div>
    </article>
  );
}
