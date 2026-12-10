import { ArrowLeft, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { buttonClass } from "@/components/ui/button";
import { Card, SectionTitle, Stat } from "@/components/ui/layout";
import { getEvent, listEventMaterials, listMembersWithAttendance } from "@/features/events/queries";
import { idSchema } from "@/features/events/schemas";
import { addMaterial } from "@/features/materials/actions";
import { MaterialForm } from "@/features/materials/components/material-form";
import { MaterialList } from "@/features/materials/components/material-list";
import { canManageEvent } from "@/features/speakers/access";
import { QuestionsPanel } from "@/features/speakers/components/questions-panel";
import { listQuestions } from "@/features/speakers/queries";
import { requireSpeaker } from "@/lib/dal";
import { formatEventRange } from "@/lib/dates";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Minha palestra" };

export default async function SpeakerTalkPage({ params }: PageProps<"/palestrante/[id]">) {
  const user = await requireSpeaker();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const event = await getEvent(id.data);
  if (!event) notFound();
  if (!(await canManageEvent(user, event.id))) redirect("/palestrante");

  const [materials, questions, members] = await Promise.all([
    listEventMaterials(event.id),
    listQuestions(event.id),
    listMembersWithAttendance(event.id),
  ]);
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
          <p className="font-mono text-[11px] font-semibold tracking-[0.2em] text-violet uppercase">
            {formatEventRange(event.startsAt, event.endsAt)}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {event.title}
          </h1>
        </div>
        <Link href={`/eventos/${event.id}`} className={buttonClass("secondary")}>
          Ver página da aula
        </Link>
      </header>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Presenças confirmadas" value={present} icon={<Users className="size-5" />} />
        <Stat label="Perguntas sem resposta" value={pending} />
        <Stat label="Materiais publicados" value={materials.length} />
      </div>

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
    </>
  );
}
