import { FileText, Inbox, Link2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonClass } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { Card, EmptyState, PageHeader, SectionTitle } from "@/components/ui/layout";
import { SubmitButton } from "@/components/ui/submit-button";
import { deleteActivity, updateActivity } from "@/features/activities/admin-actions";
import { ActivityForm } from "@/features/activities/components/activity-form";
import { ReviewForm } from "@/features/activities/components/review-form";
import { StatusBadge } from "@/features/activities/components/status-badge";
import { listEventOptions } from "@/features/activities/event-options";
import {
  countMembers,
  getActivity,
  listSubmissionsForActivity,
} from "@/features/activities/queries";
import { idSchema } from "@/features/events/schemas";
import { requireAdmin } from "@/lib/dal";
import { formatDateTime, toLocalInputValue } from "@/lib/dates";
import { formatBytes } from "@/lib/uploads";

export const metadata: Metadata = { title: "Atividade · Admin" };

export default async function AdminActivityPage({ params }: PageProps<"/admin/atividades/[id]">) {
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
  const due = activity.dueAt ? toLocalInputValue(activity.dueAt) : null;

  return (
    <>
      <PageHeader
        eyebrow="Atividades"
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
        {subs.length === 0 ? (
          <EmptyState title="Nenhuma entrega ainda" icon={<Inbox className="size-6" />}>
            As entregas aparecem aqui assim que as participantes enviarem.
          </EmptyState>
        ) : (
          <ul className="flex flex-col gap-4">
            {subs.map((s) => (
              <li key={s.id}>
                <Card className="grid gap-5 lg:grid-cols-[1fr_22rem]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <Avatar name={s.userName} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">{s.userName}</p>
                        <p className="truncate text-xs text-ink-soft">
                          {s.userEmail} · enviada em {formatDateTime(s.submittedAt)}
                        </p>
                      </div>
                      <StatusBadge
                        view={s.status}
                        label={s.status === "submitted" ? "Para corrigir" : undefined}
                      />
                    </div>
                    <div className="mt-4 space-y-2 text-sm">
                      {s.fileName && (
                        <a
                          href={`/api/entregas/${s.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 font-semibold text-violet hover:underline"
                        >
                          <FileText className="size-4" aria-hidden /> {s.fileName}
                          <span className="font-normal text-ink-soft">
                            {formatBytes(s.sizeBytes)}
                          </span>
                        </a>
                      )}
                      {s.linkUrl && (
                        <a
                          href={s.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          className="flex items-center gap-2 font-semibold break-all text-violet hover:underline"
                        >
                          <Link2 className="size-4 shrink-0" aria-hidden /> {s.linkUrl}
                        </a>
                      )}
                      {s.text && (
                        <p className="rounded-xl bg-mist p-3 whitespace-pre-line">{s.text}</p>
                      )}
                    </div>
                  </div>
                  <ReviewForm submissionId={s.id} feedback={s.feedback} />
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <details className="group mb-6 rounded-2xl border border-line bg-white shadow-xs">
        <summary className="flex cursor-pointer list-none items-center justify-between p-5 font-display text-lg font-bold">
          Dados da atividade
          <span className="text-sm font-semibold text-violet group-open:hidden">Editar</span>
        </summary>
        <div className="border-t border-line p-5">
          <ActivityForm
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
