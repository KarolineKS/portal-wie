import { ArrowLeft, ChevronRight, ClipboardList, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { buttonClass } from "@/components/ui/button";
import { Badge, Card, SectionTitle, Stat } from "@/components/ui/layout";
import { listActivitiesForEvent } from "@/features/activities/queries";
import { getEvent, listEventMaterials, listMembersWithAttendance } from "@/features/events/queries";
import { idSchema } from "@/features/events/schemas";
import { LivePanel } from "@/features/events/components/live-panel";
import { checkinWindow } from "@/features/events/rules";
import { addMaterial } from "@/features/materials/actions";
import { MaterialForm } from "@/features/materials/components/material-form";
import { MaterialList } from "@/features/materials/components/material-list";
import { EventForm } from "@/features/events/admin/event-form";
import { updateTalk } from "@/features/events/speaker-actions";
import { canManageEvent } from "@/features/speakers/access";
import { QuestionsPanel } from "@/features/speakers/components/questions-panel";
import { listQuestions } from "@/features/speakers/queries";
import { requireSpeaker } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Minha palestra" };

export default async function SpeakerTalkPage({ params }: PageProps<"/palestrante/[id]">) {
  const df = await getDateFormat();
  const user = await requireSpeaker();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const event = await getEvent(id.data);
  if (!event) notFound();
  if (!(await canManageEvent(user, event.id))) redirect("/palestrante");

  const [materials, questions, members, tasks] = await Promise.all([
    listEventMaterials(event.id),
    listQuestions(event.id),
    listMembersWithAttendance(event.id),
    listActivitiesForEvent(event.id),
  ]);
  const toReview = tasks.reduce((sum, t) => sum + t.pending, 0);
  const present = members.filter((m) => m.attendedAt).length;
  const pending = questions.filter((q) => !q.answer).length;

  return (
    <>
      <Link
        href="/palestrante"
        className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-violet"
      >
        <ArrowLeft className="size-4" aria-hidden /> Minhas palestras
      </Link>
      <header className="mt-4 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-violet">
            {df.eventRange(event.startsAt, event.endsAt)}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {event.title}
          </h1>
        </div>
        <Link href={`/eventos/${event.id}`} className={buttonClass("secondary")}>
          Ver página da aula
        </Link>
      </header>

      {event.status === "pending" && (
        <p
          role="status"
          className="mb-6 rounded-(--radius-card) border border-gold/40 bg-gold/10 px-4 py-3 text-sm"
        >
          <span className="font-medium">Em análise.</span> A palestra ainda não aparece na agenda. A
          organização foi avisada e vai aprovar em breve. Você já pode subir slides e materiais.
        </p>
      )}

      <LivePanel
        eventId={event.id}
        meetingUrl={event.meetingUrl}
        checkinCode={event.checkinCode}
        checkinWindow={`Aceito de ${df.dateTime(checkinWindow(event).opensAt)} até ${df.dateTime(checkinWindow(event).closesAt)}.`}
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Presenças confirmadas" value={present} icon={<Users className="size-5" />} />
        <Stat label="Perguntas sem resposta" value={pending} />
        <Stat label="Entregas para corrigir" value={toReview} />
        <Stat label="Materiais publicados" value={materials.length} />
      </div>

      {tasks.length > 0 && (
        <section aria-labelledby="atividades" className="mb-8">
          <SectionTitle id="atividades">Atividades da aula</SectionTitle>
          <ul className="divide-y divide-line overflow-hidden rounded-(--radius-card) border border-line bg-white">
            {tasks.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/palestrante/atividades/${t.id}`}
                  className="group flex items-center gap-3 px-4 py-3 hover:bg-mist/60"
                >
                  <ClipboardList className="size-4 shrink-0 text-ink-faint" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{t.title}</span>
                    <span className="block text-xs text-ink-soft">
                      {t.total} {t.total === 1 ? "entrega" : "entregas"}
                      {t.dueAt && ` · prazo ${df.dateTime(t.dueAt)}`}
                    </span>
                  </span>
                  {t.pending > 0 && <Badge tone="orchid">{t.pending} para corrigir</Badge>}
                  <ChevronRight
                    className="size-4 text-ink-faint group-hover:text-ink"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-8 xl:grid-cols-2">
        <section aria-labelledby="perguntas">
          <SectionTitle id="perguntas">Perguntas das participantes</SectionTitle>
          <QuestionsPanel eventId={event.id} questions={questions} viewerId={user.id} canAnswer />
        </section>
        <section aria-labelledby="materiais">
          <SectionTitle id="materiais">Slides e gravação</SectionTitle>
          <Card className="space-y-5">
            {materials.length > 0 && <MaterialList items={materials} canDelete />}
            <MaterialForm
              action={addMaterial.bind(null, event.id)}
              eventId={event.id}
              maxMb={env().UPLOAD_MAX_MB}
              videoMaxMb={env().UPLOAD_VIDEO_MAX_MB}
            />
          </Card>
        </section>
      </div>

      <details className="group mt-8 rounded-(--radius-card) border border-line bg-white">
        <summary className="flex cursor-pointer list-none items-center justify-between p-5 font-semibold">
          Dados da palestra
          <span className="text-sm font-medium text-violet group-open:hidden">Editar</span>
        </summary>
        <div className="border-t border-line p-6">
          <EventForm
            action={updateTalk.bind(null, event.id)}
            submitLabel="Salvar palestra"
            zoneName={df.zoneName()}
            organizer={false}
            defaults={{
              title: event.title,
              description: event.description ?? "",
              location: event.location ?? "",
              meetingUrl: event.meetingUrl ?? "",
              date: df.toInput(event.startsAt).slice(0, 10),
              startTime: df.toInput(event.startsAt).slice(11),
              endTime: df.toInput(event.endsAt).slice(11),
            }}
          />
        </div>
      </details>
    </>
  );
}
