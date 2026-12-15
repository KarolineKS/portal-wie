import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PageHeader, SectionTitle } from "@/components/ui/layout";
import { SubmissionReviewList } from "@/features/activities/components/submission-review-list";
import { getActivity, listSubmissionsForActivity } from "@/features/activities/queries";
import { idSchema } from "@/features/events/schemas";
import { canReviewActivity } from "@/features/speakers/access";
import { requireSpeaker } from "@/lib/dal";
import { getDateFormat } from "@/lib/timezone";

export const metadata: Metadata = { title: "Corrigir entregas" };

export default async function SpeakerActivityPage({
  params,
}: PageProps<"/palestrante/atividades/[id]">) {
  const user = await requireSpeaker();
  const id = idSchema.safeParse((await params).id);
  if (!id.success) notFound();
  const activity = await getActivity(id.data);
  if (!activity) notFound();
  if (!(await canReviewActivity(user, activity))) redirect("/palestrante");

  const [subs, df] = await Promise.all([listSubmissionsForActivity(activity.id), getDateFormat()]);
  const pending = subs.filter((s) => s.status === "submitted").length;
  const back = activity.eventId ? `/palestrante/${activity.eventId}` : "/palestrante";

  return (
    <>
      <Link
        href={back}
        className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-violet"
      >
        <ArrowLeft className="size-4" aria-hidden /> {activity.eventTitle ?? "Minhas palestras"}
      </Link>
      <div className="mt-4">
        <PageHeader
          title={activity.title}
          description={[
            `${subs.length} ${subs.length === 1 ? "entrega" : "entregas"}`,
            `${pending} para corrigir`,
            activity.points > 0 ? `${activity.points} pts ao aprovar` : null,
            activity.dueAt ? `prazo ${df.dateTime(activity.dueAt)}` : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        />
      </div>
      {activity.instructions && (
        <section aria-labelledby="enunciado" className="mb-8 max-w-3xl">
          <SectionTitle id="enunciado">Enunciado</SectionTitle>
          <p className="text-sm leading-relaxed whitespace-pre-line text-ink-soft">
            {activity.instructions}
          </p>
        </section>
      )}
      <section aria-labelledby="entregas">
        <SectionTitle id="entregas">Entregas</SectionTitle>
        <SubmissionReviewList submissions={subs} />
      </section>
    </>
  );
}
