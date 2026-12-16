import { ArrowLeft, CalendarClock, FileText, Link2, MessageSquare, Star } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/layout";
import { StatusBadge } from "@/features/activities/components/status-badge";
import { SubmissionForm } from "@/features/activities/components/submission-form";
import { getActivity, getUserSubmission } from "@/features/activities/queries";
import { activityView, canSubmit } from "@/features/activities/rules";
import { idSchema } from "@/features/events/schemas";
import { isParticipant } from "@/features/members/access";
import { requireUser } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Atividade" };

export default async function ActivityPage({ params }: PageProps<"/atividades/[id]">) {
  const df = await getDateFormat();
  const user = await requireUser();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const activity = await getActivity(id.data);
  if (!activity) notFound();
  const submission = await getUserSubmission(activity.id, user.id);
  const participates = isParticipant(user);
  const now = new Date();
  const view = activityView(activity, submission?.status ?? null, now);
  const open = canSubmit(activity, submission?.status ?? null, now);

  return (
    <article className="mx-auto max-w-3xl">
      <Link
        href="/atividades"
        className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-violet"
      >
        <ArrowLeft className="size-4" aria-hidden /> Atividades
      </Link>

      <header className="mt-4 rounded-(--radius-card) border border-line bg-white p-6">
        <StatusBadge view={view} />
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight">
          {activity.title}
        </h1>
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft">
          <span className="inline-flex items-center gap-1.5">
            <CalendarClock className="size-4" aria-hidden />
            {activity.dueAt ? `Prazo: ${df.dateTime(activity.dueAt)}` : "Sem prazo"}
          </span>
          {activity.points > 0 && (
            <span className="inline-flex items-center gap-1.5 text-[#8a6614]">
              <Star className="size-4 text-ink-faint" aria-hidden /> {activity.points} pts ao ser
              aprovada
            </span>
          )}
          {activity.eventId && activity.eventTitle && (
            <Link href={`/eventos/${activity.eventId}`} className="text-violet hover:underline">
              Aula: {activity.eventTitle}
            </Link>
          )}
        </p>
        {activity.instructions && (
          <div className="mt-5 border-t border-line pt-5 leading-relaxed whitespace-pre-line">
            {activity.instructions}
          </div>
        )}
      </header>

      {submission?.feedback && (
        <Card className="mt-6 border-orchid/30 bg-orchid/5">
          <p className="flex items-center gap-2 text-sm font-semibold text-orchid">
            <MessageSquare className="size-4" aria-hidden /> Comentário da organização
          </p>
          <p className="mt-2 whitespace-pre-line">{submission.feedback}</p>
        </Card>
      )}

      {(participates || submission) && (
        <section aria-labelledby="entrega" className="mt-6">
          <Card className="p-6">
            <h2 id="entrega" className="font-display text-xl font-bold">
              Sua entrega
            </h2>
            {submission && (
              <div className="mt-4 space-y-2 rounded-xl bg-mist p-4 text-sm">
                <p className="text-ink-soft">Enviada em {df.dateTime(submission.submittedAt)}</p>
                {submission.fileName && (
                  <a
                    href={`/api/entregas/${submission.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 font-semibold text-violet hover:underline"
                  >
                    <FileText className="size-4" aria-hidden /> {submission.fileName}
                  </a>
                )}
                {submission.linkUrl && (
                  <a
                    href={submission.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 font-semibold break-all text-violet hover:underline"
                  >
                    <Link2 className="size-4 shrink-0" aria-hidden /> {submission.linkUrl}
                  </a>
                )}
                {submission.text && <p className="whitespace-pre-line">{submission.text}</p>}
              </div>
            )}
            <div className="mt-5">
              {open && participates ? (
                <SubmissionForm
                  activityId={activity.id}
                  accepts={{
                    file: activity.acceptsFile,
                    link: activity.acceptsLink,
                    text: activity.acceptsText,
                  }}
                  current={submission}
                  maxMb={env().UPLOAD_MAX_MB}
                />
              ) : (
                <p className="text-sm text-ink-soft">
                  {view === "approved"
                    ? "Entrega aprovada. Os pontos já estão no seu extrato."
                    : participates
                      ? "O prazo terminou e não dá mais para enviar."
                      : "Entrega registrada no seu histórico."}
                </p>
              )}
            </div>
          </Card>
        </section>
      )}

      {user.role === "admin" && (
        <Link
          href={`/admin/atividades/${activity.id}`}
          className={buttonClass("secondary", "mt-6")}
        >
          Ver entregas no admin
        </Link>
      )}
    </article>
  );
}
