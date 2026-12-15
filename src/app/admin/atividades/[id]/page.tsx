import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonClass } from "@/components/ui/button";
import { Card, PageHeader, SectionTitle } from "@/components/ui/layout";
import { SubmitButton } from "@/components/ui/submit-button";
import { deleteActivity, updateActivity } from "@/features/activities/admin-actions";
import { ActivityForm } from "@/features/activities/components/activity-form";
import { SubmissionReviewList } from "@/features/activities/components/submission-review-list";
import { listEventOptions } from "@/features/activities/event-options";
import {
  countMembers,
  getActivity,
  listSubmissionsForActivity,
} from "@/features/activities/queries";
import { idSchema } from "@/features/events/schemas";
import { requireAdmin } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Atividade · Admin" };

export default async function AdminActivityPage({ params }: PageProps<"/admin/atividades/[id]">) {
  const df = await getDateFormat();
  await requireAdmin();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const activity = await getActivity(id.data);
  if (!activity) notFound();
  const [subs, members, events] = await Promise.all([
    listSubmissionsForActivity(activity.id),
    countMembers(),
    listEventOptions(),
  ]);
  const pending = subs.filter((s) => s.status === "submitted").length;
  const due = activity.dueAt ? df.toInput(activity.dueAt) : null;

  return (
    <>
      <PageHeader
        title={activity.title}
        description={`${subs.length} de ${members} participantes entregaram · ${pending} para corrigir`}
        actions={
          <Link href={`/atividades/${activity.id}`} className={buttonClass("secondary")}>
            Ver como participante
          </Link>
        }
      />

      <section aria-labelledby="entregas" className="mb-8">
        <SectionTitle id="entregas">Entregas</SectionTitle>
        <SubmissionReviewList submissions={subs} />
      </section>

      <details className="group mb-6 rounded-(--radius-card) border border-line bg-white">
        <summary className="flex cursor-pointer list-none items-center justify-between p-5 font-display text-lg font-bold">
          Dados da atividade
          <span className="text-sm font-semibold text-violet group-open:hidden">Editar</span>
        </summary>
        <div className="border-t border-line p-5">
          <ActivityForm
            zoneName={df.zoneName()}
            action={updateActivity.bind(null, activity.id)}
            events={events}
            submitLabel="Salvar alterações"
            defaults={{
              title: activity.title,
              instructions: activity.instructions ?? "",
              eventId: activity.eventId ?? "",
              dueDate: due?.slice(0, 10) ?? "",
              dueTime: due?.slice(11) ?? "23:59",
              points: activity.points,
              acceptsFile: activity.acceptsFile,
              acceptsLink: activity.acceptsLink,
              acceptsText: activity.acceptsText,
            }}
          />
        </div>
      </details>

      <Card tone="danger">
        <h2 className="font-display text-lg font-bold text-danger">Excluir atividade</h2>
        <p className="mt-1 mb-4 text-sm text-ink-soft">
          Remove a atividade, as entregas e os pontos que ela deu.
        </p>
        <form action={deleteActivity.bind(null, activity.id)}>
          <SubmitButton
            variant="danger"
            pendingLabel="Excluindo…"
            confirm="Excluir esta atividade e todas as entregas?"
          >
            Excluir atividade
          </SubmitButton>
        </form>
      </Card>
    </>
  );
}
